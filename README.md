# Portfolio

Mohammed Kraizem's portfolio site. Astro, Tailwind CSS and TypeScript. The plan is in [plan.md](plan.md).

Everything runs in Docker. Open Docker Desktop, then use `dev.bat` from this folder. In PowerShell, write `.\dev` instead of `dev`.

| Command | What it does |
| --- | --- |
| `dev up` | Starts the site at http://localhost:4321 and shows its messages. `Ctrl+C` stops it. |
| `dev start` | The same, in the background |
| `dev down` | Stops and deletes the containers. Volumes are kept. |
| `dev restart` | Starts again with a fresh container |
| `dev logs` | Follows the messages of the running site |
| `dev status` | Shows which containers are running |
| `dev test` | Checks the types and builds the finished site |
| `dev preview` | Runs the finished site at http://localhost:4322 |
| `dev add <name>`, `dev remove <name>` | Adds or removes a package |
| `dev shell` | Opens a terminal inside the running container |
| `dev clean` | Deletes the containers, images and volumes to free disk space |

Edits in `src` and `public` show up in the browser by themselves.

Vercel builds the live site and publishes every push to `main`.

To add a project, add a Markdown file to `src/content/projects`.
