# Mridul Kumar Kalindi – Engineering Portfolio

A static, dependency-free portfolio (HTML, CSS, vanilla JS, JSON). No backend, no build step.

## Structure

| Path | Purpose |
|---|---|
| `index.html` | Single-page site: all sections and anchor navigation |
| `assets/css/style.css` | Styling, light/dark theme, responsive layout |
| `assets/js/render.js` | Loads JSON and renders timeline, skills, gallery, case studies |
| `assets/js/lightbox.js` | Full-screen viewer (images, MP4, YouTube/Vimeo, PDF) |
| `assets/js/main.js` | Navigation, theme toggle, startup |
| `data/*.json` | **All editable content.** Edit these, not the HTML |
| `assets/images`, `assets/videos`, `assets/documents` | Media and downloads |
| `projects/<project-id>/` | Per-project files (images, drawings, PDFs) |

## Running locally

JSON files are loaded with `fetch`, so open the site through a local server, not by double-clicking `index.html`:

```bash
cd portfolio
python -m http.server 8000
```

Then visit http://localhost:8000.

## Adding content (no HTML editing)

1. Put files in the right folder, e.g. `projects/five-forks/bim-plan.jpg`.
2. Add an entry to `data/projects.json` under `media`:
```json
{ "type": "image", "src": "projects/five-forks/bim-plan.jpg", "thumb": "projects/five-forks/bim-plan-thumb.webp",
  "title": "Electrical room BIM model", "description": "Coordinated model, Revit", "category": "mepf-bim" }
```
   - `type`: `image`, `video`, `pdf` or `comparison`
   - Videos: use `"embed": "youtube"` or `"vimeo"` with `"embedId"`, or `"src"` for MP4
   - Add `"download": true` to show a download link
   - `category` must match an id in `data/gallery.json`
3. Refresh the page. Missing files show a labelled fallback instead of a broken image.

## Placeholders

Every item marked `[CONFIRM …]` or `placeholder` needs your real information. Search the code for `CONFIRM` to find them all. Do not publish a placeholder as fact.

## Deploying to GitHub Pages

1. **Create a GitHub account** at github.com if you do not have one.
2. **Create a public repository** named `portfolio` (or `<username>.github.io` for a root URL).
3. **Upload files**: on the repo page, choose *Add file → Upload files*, drag the contents of the `portfolio` folder (not the folder itself), and commit.
4. **Configure Pages**: *Settings → Pages*. Under *Build and deployment*, set *Source* to *Deploy from a branch*.
5. **Select the branch**: choose `main` and `/ (root)`, then *Save*.
6. **Publish**: wait 1–3 minutes. The URL appears at the top of the Pages settings: `https://<username>.github.io/portfolio/`.
7. **Verify**: open the URL, test every menu link, the theme toggle, a gallery filter, the lightbox, and the resume download on desktop and phone.
8. **Update later**: upload changed files to the same folder paths (or use `git push` if you use Git). Changes appear within a few minutes.
9. **Custom domain** (optional): buy a domain, then in *Settings → Pages → Custom domain* enter it. At your registrar, add the DNS records GitHub shows (CNAME to `<username>.github.io` for a subdomain, or A records for the apex domain). Tick *Enforce HTTPS* once it becomes available.

## Storage and privacy

- GitHub repositories are best kept under about 1 GB, with a soft limit of 100 MB per file. **Compress images** (WEBP, around 1600 px wide for galleries) and create thumbnails.
- **Do not upload large videos.** Host them on YouTube or Vimeo and embed them.
- For large renderings or PDFs, consider external storage and link to them. **Git LFS** is an option for large binaries, but it has its own bandwidth quotas.
- **Never commit** confidential client drawings, personal identifiers (date of birth, passport details) or restricted documents. Check each file is authorized for publication. `.gitignore` includes `assets/documents/confidential/` as a guard.

## Deployment checklist

- [ ] Repo is public and contains `index.html` at the root
- [ ] Pages source is `main` / root, and the site loads
- [ ] All nav links scroll to the correct section
- [ ] Gallery filters and lightbox work; missing files show fallbacks
- [ ] No `[CONFIRM]` text remains in public content
- [ ] Resume PDF downloads correctly
- [ ] Only authorized work samples are published
