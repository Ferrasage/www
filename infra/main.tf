# The live website. Vercel builds it with Vite on every push; redirects and rewrites stay in vercel.json.
resource "vercel_project" "www" {
  name         = "www"
  framework    = "vite"
  node_version = "24.x"

  git_repository = {
    type              = "github"
    repo              = var.github_repo
    production_branch = "main"
  }

  # Previews need a Vercel login. The custom domains stay public.
  vercel_authentication = {
    deployment_type = "standard_protection_new"
  }
  git_fork_protection = true

  lifecycle {
    prevent_destroy = true
  }
}

resource "vercel_project_domain" "apex" {
  project_id = vercel_project.www.id
  domain     = var.domain

  lifecycle {
    prevent_destroy = true
  }
}

resource "vercel_project_domain" "www" {
  project_id           = vercel_project.www.id
  domain               = "www.${var.domain}"
  redirect             = vercel_project_domain.apex.domain
  redirect_status_code = 308

  lifecycle {
    prevent_destroy = true
  }
}

resource "vercel_project_domain" "vercel_app" {
  project_id = vercel_project.www.id
  domain     = "ferrasage.vercel.app"

  lifecycle {
    prevent_destroy = true
  }
}
