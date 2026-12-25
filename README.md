# Mridul Kumar Kalindi – Engineering Portfolio

A static portfolio site built with HTML, CSS and vanilla JavaScript. Content is stored in JSON files, so most updates do not require editing HTML.

## Structure

| Path | Contents |
|---|---|
| `index.html` | Home page: profile, statistics, about, experience, career journey, disciplines, portfolio gallery, projects, leadership, education, documents, contact |
| `project.html` | Project detail page, opened as `project.html?id=<project-id>` |
| `data/projects.json` | Project index shown on the Projects list |
| `data/case-studies.json` | Detailed record for each project, keyed by the same id |
| `data/career-timeline.json` | Year-by-year record of roles, regions, projects, standards and tools |
| `data/experience.json` | Employment history |
| `data/skills.json` | Skill groups and software |
| `data/services.json` | Engineering disciplines and reference standards |
| `data/gallery.json` | Project category labels |
| `data/samples.json` | Deliverable samples (reports, scripts, plugin videos, tricks) |
| `assets/images/projects/<project-id>/` | Photographs and drawings for each project |
| `assets/documents/resume/` | Resume PDF |

## Running locally

The site loads JSON with `fetch`, so it must be served over HTTP rather than opened from disk:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Adding or changing a project

1. Add an entry to `data/projects.json` with a unique `id`.
2. Add a matching entry to `data/case-studies.json` under the same `id`.
3. Place photographs in `assets/images/projects/<id>/` and reference them in the case study's `media` list:

```json
{ "type": "image", "src": "assets/images/projects/<id>/photo.webp",
  "thumb": "assets/images/projects/<id>/photo-thumb.webp",
  "title": "Operating room", "description": "Short caption.", "category": "mepf-bim" }
```

   - `type`: `image`, `video` or `pdf`
   - Videos may use `"embed": "youtube"` or `"vimeo"` with `"embedId"`, or an MP4 `src`
   - `category` must match an `id` in `data/gallery.json`
   - Add `"download": true` to show a download link

4. Set `cover` in `projects.json` to show a card and header image.

Deliverable samples (reports, automation scripts, plugin videos and tricks) are listed in `data/samples.json`. Their files go in `assets/documents/samples/` and `assets/videos/samples/`. Project photographs stay in the Projects section only.

## Updating the resume

Replace `assets/documents/resume/Mridul-Kumar-Kalindi-Resume.pdf` with the new file, keeping the same name.

## Publishing to GitHub Pages

1. Upload or commit the site files to the repository root.
2. In the repository, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
3. The site is available at the Pages address shown on that screen, usually `https://<username>.github.io/<repository>/`.

## Guidelines for media

- Use optimised WebP or JPEG images, about 1600 px wide for galleries, with thumbnails of about 800 px.
- Host large videos on YouTube or Vimeo and embed them.
- Publish only material you are authorised to share, and remove client-identifying details where required.
- Do not commit personal identifiers such as date of birth or passport details.
