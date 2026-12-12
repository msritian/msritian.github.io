# msritian.github.io

Personal site of Shivam Mittal: https://msritian.github.io/

A static page with no build step. Pushing to `main` publishes it through GitHub Pages. The research page lives in the
separate `research` repository.

| File | What it holds |
|---|---|
| `data/about.json` | Headline, tags, roles wanted, resume link and featured research |
| `data/education.json`, `data/timeline.json` | Education and experience |
| `data/projects.json`, `data/skills.json` | Patent, projects, awards and skills |
| `data/profile.json` | Photo, links and contact details |

To update the resume, add the new PDF to `assets/`, replace `assets/Shivam_Mittal_Resume.pdf` with the same file, and
change `resume` and `resumeVersion` in `data/about.json`.

Preview with `python3 -m http.server`, then open http://localhost:8000.
