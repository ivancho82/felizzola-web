# Felizzola — static website

Public site files live in [`web/`](web/). Deploy via **GitHub Actions** (recommended when using a repository) or the **Python script** from your machine.

**License:** [MIT](LICENSE) (copyright © 2025 Ivan Dario Cuervo Merchan). Full legal text in [`LICENSE`](LICENSE); reuse and attribution rules in [License and attribution](#license-and-attribution) below.

## License and attribution

This project is released under the **[MIT License](LICENSE)** (see `LICENSE`).

**Additional attribution requirement:** If you reuse a substantial part of this work—source code, layout, assets, or documentation—in **another project or product**, you **must** clearly credit **Ivan Dario Cuervo Merchan** (`ivan.cuervom@gmail.com`). Where practical, also include a **link to this repository** (or to the canonical project URL). This is on top of keeping the MIT copyright and permission notices in software copies.

*Rationale:* MIT is permissive for reuse; this clause makes the naming expectation explicit for forks, templates, or derivative sites.

---

## Deploy with GitHub Actions (FTP)

Workflow: [`.github/workflows/deploy-ftp.yml`](.github/workflows/deploy-ftp.yml).

### When it runs

- **Push to `main`** that changes files under `web/` or the workflow file (typical flow: merge from `feature/...` via pull request).
- **Manual:** GitHub → *Actions* → *Deploy web to FTP* → *Run workflow*.

The branch does not have to be named `feature/**`: any update to `main` that touches `web/` triggers a deploy. With `feature/name` branches, the usual flow is PR → merge to `main` → automatic deploy.

### Repository secrets

In the repo: *Settings* → *Secrets and variables* → *Actions* → *New repository secret*.

| Secret | Description |
|--------|-------------|
| `FTP_SERVER` | FTP host (e.g. `ftp.example.com`) |
| `FTP_USERNAME` | Username |
| `FTP_PASSWORD` | Password |
| `FTP_SERVER_DIR` | Remote folder **with a trailing slash** (e.g. `public_html/` or `www/`). If the FTP account already opens at the site root, `./` is common |

[FTP-Deploy-Action](https://github.com/SamKirkland/FTP-Deploy-Action) requires `server-dir` to end with `/`. By default it **does not** delete remote files that were removed from the repo (`dangerous-clean-slate: false`).

### FTPS or non-default port

Extend the *Deploy to FTP* step in the YAML with the action’s `protocol` and `port` inputs, or use the local script [`src/deploy_ftp.py`](src/deploy_ftp.py) with `FTP_USE_TLS`.

---

## Deploy with FTP (Python + uv)

Tool: [`src/deploy_ftp.py`](src/deploy_ftp.py). Uploads the `web/` tree recursively, preserving paths (`assets/`, `locales/`, HTML, etc.).

### Requirements

- [uv](https://docs.astral.sh/uv/) on your machine (see official install instructions).
- FTP or FTPS access to your host.

### One-time setup

1. At the **project root** (where `requirements.txt` is):

   ```bash
   uv venv
   ```

2. Install deploy dependencies (`python-dotenv` for optional `.env` loading):

   ```bash
   uv pip install -r requirements.txt
   ```

3. Copy and edit environment variables:

   ```bash
   cp .env.example .env
   ```

   Set at least `FTP_HOST`, `FTP_USER`, and `FTP_PASSWORD`. Set `FTP_REMOTE_DIR` to your public folder (`public_html`, `www`, `htdocs`, etc.).

4. **Do not commit `.env`.** It is listed in `.gitignore`.

### Run with uv

From the project root:

```bash
# List what would be uploaded (no FTP connection for the dry-run listing logic)
uv run python src/deploy_ftp.py --dry-run

# Upload for real
uv run python src/deploy_ftp.py
```

**Without manually activating the venv:** `uv run` uses the project environment after `uv venv` and `uv pip install`.

**One-shot** (install requirements for that invocation only):

```bash
uv run --with-requirements requirements.txt python src/deploy_ftp.py --dry-run
uv run --with-requirements requirements.txt python src/deploy_ftp.py
```

### CLI options

| Option | Description |
|--------|-------------|
| `--dry-run` | List files and remote paths without connecting. |
| `--local DIR` | Local folder relative to repo root (default: `web` or `FTP_LOCAL_DIR`). |
| `--remote PATH` | Overrides `FTP_REMOTE_DIR` (no leading/trailing slashes). |

### Environment variables (`.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `FTP_HOST` | Yes (for upload) | FTP server |
| `FTP_USER` | Yes | Username |
| `FTP_PASSWORD` | Yes | Password |
| `FTP_REMOTE_DIR` | No | Remote base path (e.g. `public_html`) |
| `FTP_PORT` | No | Default `21` |
| `FTP_USE_TLS` | No | `1` or `true` for explicit FTPS |
| `FTP_LOCAL_DIR` | No | Default `web` |

### Preview locally

```bash
cd web && python3 -m http.server 8765
```

Open `http://localhost:8765/`.

### Static assets

See [`web/assets/README.md`](web/assets/README.md) for `icons/` and `img/` layout.

---

## License

This repository is released under the **[MIT License](LICENSE)**.

Copyright © 2025 **Ivan Dario Cuervo Merchan** (`ivan.cuervom@gmail.com`). For an additional attribution requirement when reusing this work elsewhere, read [License and attribution](#license-and-attribution) near the top of this file.
