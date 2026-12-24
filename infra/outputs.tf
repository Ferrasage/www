output "project_id" {
  value = vercel_project.www.id
}

output "url" {
  value = "https://${vercel_project_domain.apex.domain}"
}
