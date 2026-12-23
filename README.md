# Ismael Mestre — Engineering portfolio

Static portfolio site (HTML, CSS, vanilla JS), hosted on GitHub Pages.

## Structure

```
index.html                 Home: profile, experience, skills, contact
projects.html              All projects
projects/*.html            One page per project
viewer/                    Interactive Three.js conveyor viewer (embedded in project 01)
assets/css, assets/js      Shared styles and scripts (site.js holds the profile and project list)
assets/img, assets/video   Images, renders and the belt simulation video
assets/docs                Resume and calculation summaries (PDF)
assets/fonts               Self-hosted fonts (SIL Open Font License)
```

## Common edits

- **LinkedIn / email / resume:** edit `PROFILE` at the top of `assets/js/site.js`.
- **Add a project:** add an entry to `PROJECTS` in `assets/js/site.js` and create its page in `projects/` (copy an existing one).
- **Interactive 3D model on a calculation page:** export the assembly as `.glb` and save it as
  `assets/models/lifting-cage.glb` or `assets/models/trestle.glb`. The page shows a rotatable viewer automatically when the file exists. Keep each file under ~20 MB.

## Local preview

The 3D viewer needs a web server (it loads `.glb` and `.json` files): open the folder in VS Code and use *Live Server*, or run `python -m http.server` and visit `http://localhost:8000`.
