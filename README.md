# msritian.github.io

Personal site of Shivam Mittal: https://msritian.github.io/

Plain HTML, CSS and a little JavaScript. There is no build step.

| File | What it holds |
|---|---|
| `index.html` | All the content: research, experience, education, contact |
| `styles.css` | Layout, type and colours, in light and dark |
| `main.js` | Hero video controls, and playing clips only while on screen |
| `assets/Shivam_Mittal_Resume.pdf` | Current resume. Replace this file to update every resume link |
| `assets/media/` | Clips and figures taken from the project repositories |

Preview locally with `python3 -m http.server`, then open http://localhost:8000. Scrubbing the hero video needs a
server that supports range requests, which GitHub Pages does and Python's doesn't.

Pushing to `main` publishes the site through GitHub Pages.
