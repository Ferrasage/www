---
name: infrastructure
description: Where ferrasage.com is hosted and how it's wired — GitHub repo Ferrasage/www, Vercel project www in the ferrasage team, domains, deploy flow, and how to query/operate Vercel via CLI or REST API. Use when asked about deploys, Vercel, domains, DNS, the GitHub repo/org, moving or renaming projects, preview builds, or "why didn't my push deploy".
---

# Ferrasage infrastructure

## Map

| Piece | Value |
|---|---|
| GitHub repo | `Ferrasage/www` (public, default branch `main`), repo id `1135988886`. Old URL `drazenbuljovcic/ferrasage` redirects. |
| Local checkout | `~/Documents/projects/web/ferrasage/www` (origin `https://github.com/Ferrasage/www.git`) |
| Vercel team | `ferrasage` — `team_bTWT7sbMwKk5T7lbdsM2eNmw` (Pro) |
| Vercel project | `www` — `prj_boiOorVm7qeTPS0yYh17mTRhNaxf` (linked in `.vercel/project.json`) |
| Domains | `ferrasage.com`, `www.ferrasage.com`, `ferrasage.vercel.app` — registered externally (DNS not on Vercel) |
| Production branch | `main` → push deploys to production; other branches → previews |
| Env vars / integrations | none |
| Config | `vercel.json`: `/founder` → `/daliborbuljovcic` redirect, `/de|sv|ja` locale rewrites, SPA fallback to `/index.html` |
| CI | none (no GitHub Actions); Vercel GitHub app builds on push |
| IaC | OpenTofu in `infra/` (project settings, GitHub link, domains). Change those there, not in the dashboard; see `infra/README.md` |

Other Vercel scopes on the account (`drazenbuljovcic`, `drazenbuljovcics-projects`, `drazen`) are personal Hobby teams and hold nothing for Ferrasage.

## Access

- `gh` — GitHub account `drazenbuljovcic`, **member** (not admin) of the `Ferrasage` org. Members may create public repos. Org-admin APIs (e.g. `orgs/Ferrasage/installations`) will 403.
- `vercel` CLI — local install is old (28.x); works for `whoami`, `teams ls`, `project ls --scope ferrasage`, deploys. Upgrade with `npm i -g vercel@latest` if a command is missing.
- Vercel REST API — use the CLI's token, never print it:
  ```sh
  T=$(python3 -c "import json,os;print(json.load(open(os.path.expanduser('~/Library/Application Support/com.vercel.cli/auth.json')))['token'])")
  D=team_bTWT7sbMwKk5T7lbdsM2eNmw
  curl -s -H "Authorization: Bearer $T" "https://api.vercel.com/v9/projects/www?teamId=$D"
  ```
  Useful: `/v9/projects/www/domains`, `/v10/projects/www/env`, `/v13/deployments/<id>`, `/v6/deployments?projectId=prj_boiOorVm7qeTPS0yYh17mTRhNaxf`.

## Recipes

**Health check**
```sh
for u in https://ferrasage.com https://www.ferrasage.com; do curl -s -o /dev/null -w "$u %{http_code}\n" -L $u; done
```

**Check Vercel ↔ GitHub link** — `link.org`/`link.repo`/`link.repoId` from `/v9/projects/www` should be `Ferrasage` / `www` / `1135988886`.

**Preview build from GitHub without touching production** (proves Vercel's GitHub app can read the repo):
```sh
curl -s -X POST -H "Authorization: Bearer $T" -H "Content-Type: application/json" \
  "https://api.vercel.com/v13/deployments?teamId=$D" \
  -d '{"name":"www","project":"prj_boiOorVm7qeTPS0yYh17mTRhNaxf","gitSource":{"type":"github","repoId":1135988886,"ref":"main"}}'
```
Poll `/v13/deployments/<id>` until `readyState` is `READY` or `ERROR`. Omitting `target` keeps it a preview.

**Push didn't deploy** → the Vercel GitHub app likely lacks access to the `Ferrasage` org. Fix in Vercel → team `ferrasage` → Settings → Git (add GitHub org / grant repo access); an org owner may need to approve on GitHub.

**Transfer a Vercel project between teams** (zero downtime; moves domains, env vars, deployments, git link; NOT integrations, Blob, Global Config, logs):
```sh
CODE=$(curl -s -X POST -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{}' \
  "https://api.vercel.com/projects/<projectId>/transfer-request?teamId=<SOURCE_TEAM>" | python3 -c "import json,sys;print(json.load(sys.stdin)['code'])")
curl -s -X PUT -H "Authorization: Bearer $T" -H "Content-Type: application/json" -d '{"newProjectName":"<name>"}' \
  "https://api.vercel.com/projects/transfer-request/$CODE?teamId=<DEST_TEAM>"
```
Then poll `/v9/projects/<name>?teamId=<DEST_TEAM>` for `transferCompletedAt`, update `.vercel/project.json` `orgId`, and re-check domains.

**Transfer/rename a GitHub repo** (one call; Vercel follows via repo id):
```sh
gh api -X POST repos/<owner>/<repo>/transfer -f new_owner=<Org> -f new_name=<name>
git remote set-url origin https://github.com/<Org>/<name>.git
```

## History

- 2026-12-23: Moved repo `drazenbuljovcic/ferrasage` → `Ferrasage/www`; moved Vercel project `ferrasage` from Hobby team `drazenbuljovcics-projects` → Pro team `ferrasage`, renamed `www`; local folder moved to `ferrasage/www`. Verified domains 200 and a GitHub-sourced preview build READY afterwards.
