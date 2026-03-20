#!/usr/bin/env python3
"""
Upload the contents of `web/` (or another folder) to an FTP server,
preserving directory layout.

Environment variables or project-root `.env`:
  FTP_HOST, FTP_USER, FTP_PASSWORD — required for a real upload
  FTP_REMOTE_DIR — remote base folder (e.g. public_html), no leading/trailing slashes
  FTP_PORT — default 21
  FTP_USE_TLS — 1/true for explicit FTPS (AUTH TLS)
  FTP_LOCAL_DIR — local folder relative to project root, default web

Usage:
  uv run python src/deploy_ftp.py --dry-run
  uv run python src/deploy_ftp.py
"""

from __future__ import annotations

import argparse
import os
import posixpath
import sys
from ftplib import FTP, FTP_TLS, error_perm
from pathlib import Path


def load_dotenv() -> None:
    try:
        from dotenv import load_dotenv
    except ImportError:
        return
    root = Path(__file__).resolve().parents[1]
    env_path = root / ".env"
    if env_path.is_file():
        load_dotenv(env_path)


SKIP_NAMES = {".DS_Store", "Thumbs.db"}


def connect_ftp(
    host: str,
    user: str,
    password: str,
    port: int,
    use_tls: bool,
) -> FTP:
    if use_tls:
        ftp: FTP = FTP_TLS()
        ftp.connect(host, port, timeout=90)
        ftp.login(user, password)
        ftp.prot_p()
    else:
        ftp = FTP()
        ftp.connect(host, port, timeout=90)
        ftp.login(user, password)
    return ftp


def parse_bool(val: str | None, default: bool = False) -> bool:
    if val is None:
        return default
    return val.strip().lower() in ("1", "true", "yes", "on")


def iter_files(local_root: Path) -> list[tuple[Path, str]]:
    out: list[tuple[Path, str]] = []
    for path in sorted(local_root.rglob("*")):
        if not path.is_file():
            continue
        if path.name in SKIP_NAMES:
            continue
        rel = path.relative_to(local_root).as_posix()
        out.append((path, rel))
    return out


def remote_display(remote_base: str, rel_posix: str) -> str:
    if remote_base:
        return posixpath.join(remote_base, rel_posix)
    return rel_posix


def upload_all(
    ftp: FTP,
    local_root: Path,
    remote_base: str,
    home: str,
) -> tuple[int, int]:
    """From `home` (pwd after login), cd into remote_base and upload files."""
    uploaded = 0

    for local_path, rel_posix in iter_files(local_root):
        ftp.cwd(home)
        if remote_base:
            for part in remote_base.split("/"):
                if part:
                    ftp.cwd(part)

        subdir = posixpath.dirname(rel_posix)
        fname = posixpath.basename(rel_posix)
        if subdir:
            for part in subdir.split("/"):
                if not part:
                    continue
                try:
                    ftp.mkd(part)
                except error_perm:
                    pass
                ftp.cwd(part)

        with open(local_path, "rb") as f:
            ftp.storbinary(f"STOR {fname}", f)
        uploaded += 1
        print(f"OK {rel_posix}")

    return uploaded, 0


def ensure_remote_root(ftp: FTP, remote_base: str) -> None:
    """Create remote base path if missing; return to login home directory."""
    if not remote_base:
        return
    home = ftp.pwd()
    try:
        for part in remote_base.split("/"):
            if not part:
                continue
            try:
                ftp.mkd(part)
            except error_perm:
                pass
            try:
                ftp.cwd(part)
            except error_perm as e:
                raise RuntimeError(
                    f"Could not change into '{part}' under login root: {e}"
                ) from e
    finally:
        ftp.cwd(home)


def main() -> int:
    load_dotenv()

    parser = argparse.ArgumentParser(description="Upload web/ to an FTP server.")
    parser.add_argument("--dry-run", action="store_true", help="List remote paths only.")
    parser.add_argument(
        "--local",
        default=None,
        help="Local folder (default: FTP_LOCAL_DIR or web).",
    )
    parser.add_argument(
        "--remote",
        default=None,
        help="Remote directory (default: FTP_REMOTE_DIR).",
    )
    args = parser.parse_args()

    root = Path(__file__).resolve().parents[1]
    local_name = args.local or os.environ.get("FTP_LOCAL_DIR", "web")
    local_root = (root / local_name).resolve()
    if not local_root.is_dir():
        print(f"Local folder does not exist: {local_root}", file=sys.stderr)
        return 1

    remote_base = args.remote if args.remote is not None else os.environ.get("FTP_REMOTE_DIR", "")
    remote_base = remote_base.strip().strip("/")

    files = iter_files(local_root)
    if args.dry_run:
        print(f"Source: {local_root}")
        print(
            f"Remote base: /{remote_base}"
            if remote_base
            else "Remote base: (FTP login root)"
        )
        for _path, rel in files:
            print(f"  {rel} -> {remote_display(remote_base, rel)}")
        print(f"Total: {len(files)} file(s).")
        return 0

    host = os.environ.get("FTP_HOST", "").strip()
    user = os.environ.get("FTP_USER", "").strip()
    password = os.environ.get("FTP_PASSWORD", "")
    port = int(os.environ.get("FTP_PORT", "21") or "21")
    use_tls = parse_bool(os.environ.get("FTP_USE_TLS"))

    if not host or not user:
        print(
            "FTP_HOST or FTP_USER is missing. Set .env (see .env.example) or the environment.",
            file=sys.stderr,
        )
        return 1

    print(f"Connecting to {host}:{port} (TLS={use_tls})…")
    ftp = connect_ftp(host, user, password, port, use_tls)
    try:
        home = ftp.pwd()
        ensure_remote_root(ftp, remote_base)
        n, _ = upload_all(ftp, local_root, remote_base, home)
        print(f"Done: {n} file(s) uploaded.")
    finally:
        try:
            ftp.quit()
        except Exception:
            ftp.close()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
