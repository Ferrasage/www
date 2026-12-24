# Adopts the resources that already exist. Without these, apply would try to create a second site.
# Harmless once imported; keep them so state can be rebuilt.
import {
  to = vercel_project.www
  id = "${var.team_id}/${var.project_id}"
}

import {
  to = vercel_project_domain.apex
  id = "${var.team_id}/${var.project_id}/${var.domain}"
}

import {
  to = vercel_project_domain.www
  id = "${var.team_id}/${var.project_id}/www.${var.domain}"
}

import {
  to = vercel_project_domain.vercel_app
  id = "${var.team_id}/${var.project_id}/ferrasage.vercel.app"
}
