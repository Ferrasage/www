# Vercel infrastructure for ferrasage.com

OpenTofu config for the live Vercel project `www`: build settings, GitHub link, preview login and domains. Applied on 2026-12-25 by importing the existing project and domains.

`./tf` runs a pinned OpenTofu in Docker, so no local install is needed.

## Use

Needs `VERCEL_API_TOKEN` set to a token for the `ferrasage` team. Never commit it.

```bash
./tf init
./tf plan -out=www.tfplan
./tf apply www.tfplan
```

With no config edits, the plan must say `No changes`. On a machine without the state file it says `4 to import, 0 to add, 0 to change, 0 to destroy`. Anything else means a setting was changed in the dashboard: update the config, or apply to revert it.

## State

State is a local file, ignored by Git because this repo is public. Choose a shared backend before a second person runs apply. If the file is lost, `imports.tf` rebuilds it on the next apply.

## Not managed here

- **Redirects and rewrites:** `vercel.json`
- **DNS for ferrasage.com:** at the external registrar
- **Deployments:** Vercel builds on every push; OpenTofu is not involved
- **Web Analytics and deployment retention:** Vercel dashboard
- **app.ferrasage.com:** the `infra/` folder in `Ferrasage/ferrasage-agent`

The project and domains have `prevent_destroy`, so OpenTofu refuses to delete them.

## Versions

OpenTofu is pinned by image digest in `./tf`. The Vercel provider is pinned to 5.30.1, from before the HashiCorp CI incident of 5 December 2026 (HCSEC-2026-64). Read the bulletin before raising it.

OpenTofu skips the provider's signature check because its registry has no signing key for it. The hashes in `.terraform.lock.hcl` were compared with the ones Terraform had verified. Repeat that comparison when raising the provider.
