# Weilun Sun — personal website

The original personal-site structure, updated for current work: **Home** has a photo, short introduction, contact links, publications, and earlier presentations. **Cool Stuff** has one tab per project, with blog-like articles inside each tab. The original blue background, dark name header, orange headings, and side menu are retained in a responsive layout.

## Edit and preview

```sh
python tools/build_site.py
python -m http.server 18110 --bind 127.0.0.1
```

Open http://localhost:18110/. The generator uses only the Python standard library. Generated `index.html` and `cool_stuff.html` are checked in, so GitHub Pages does not need Python or any build service.

## Content

- Edit the Home introduction/publications in `tools/build_site.py`.
- `content/projects.json` defines project tabs, their descriptions, and the ordered article files inside each project.
- Article fragments live in `content/posts/`. Add a new fragment and list it in the project's `posts` array to add an entry. Use real dates when known; no dates are invented for archived material.
- Tekshot includes a single-video carousel in `content/posts/tekshot-gameplay.html`, with full-frame MP4s and poster images under `assets/tekshot/gameplay/`. Side arrows wrap through the clips and preserve playing/paused state. Finished playback automatically starts the next clip. Videos load on demand and retain the original game audio.
- The second Tekshot section, `content/posts/tekshot-details.html`, uses the same carousel for net physics, water, tree and turf details, with media under `assets/tekshot/details/`. Starting either carousel pauses any other playing clip.
- Dart Blaster embeds the standalone 3D viewer in `dart-blaster/` (Three.js, all files local). It loads only when its tab is opened.
- `assets/site.css` and `assets/site.js` are shared across both pages. Tabs support direct fragment links, browser back/forward, and keyboard navigation. With JavaScript disabled all project articles remain readable.
- `cool_stuff.html#rendered_images` remains an alias for the Rendering tab.

## Assets

- `images/me.jpg` is the original portrait, preserved without cropping.
- `data/CV.pdf` is the current exported CV snapshot, not an automatically synchronized document.
- Original rendering images and publication thumbnails are retained. Cool Stuff currently contains Rendering, Tekshot and Dart Blaster.
- The outdated Shape Retrieval, Basketball, and Soccer Freestyle entries and their associated screenshots/downloads are removed.
- Flash players, FLV clips, old tracking scripts/counter, and the obsolete sprite theme are removed. Git history retains their originals.
- No external fonts, trackers, or script services are required.

All changes remain local until explicitly pushed. No publishing has been performed.
