# Portfolio

Mohammed Kraizem's portfolio site. Astro, Tailwind CSS and TypeScript. The plan is in [plan.md](plan.md).

Everything runs in Docker. Nothing else needs to be installed.

| To | Run |
| --- | --- |
| Work on the site, with live reload | `docker compose up --watch`, then open http://localhost:4321 |
| Check the types, build, and see the finished site | `docker compose up --build preview`, then open http://localhost:4322 |
| Add a package | `docker compose run --rm npm install --package-lock-only <name>` |
| Stop | `Ctrl+C`, then `docker compose down` |

To add a project, add a Markdown file to `src/content/projects`.
