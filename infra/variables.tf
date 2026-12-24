variable "team_id" {
  description = "Vercel team that owns the project."
  type        = string
  default     = "team_bTWT7sbMwKk5T7lbdsM2eNmw"
}

variable "project_id" {
  description = "Existing Vercel project, used to import it."
  type        = string
  default     = "prj_boiOorVm7qeTPS0yYh17mTRhNaxf"
}

variable "github_repo" {
  type    = string
  default = "Ferrasage/www"
}

variable "domain" {
  type    = string
  default = "ferrasage.com"
}
