# jameswil.com

James Williams's website: projects, research, services, teaching and notes.
Built with [Astro](https://astro.build), served by GitHub Pages. A push to `main` publishes it.

```sh
npm install
npm run dev
npm run build     # dist/
```

| To change | Edit |
|---|---|
| A project's write-up | `src/content/work/<name>.md` |
| Which group a project or paper is in, and its few words on cards | `src/data/chapters.ts` |
| The order of projects on the Work page | `src/pages/work/index.astro` |
| A project's 3D model: its captions and colour | `src/data/discs.ts`, with the frames in `public/discs/<name>/` |
| A project's screenshots | `src/data/shots.ts`, with the pictures in `src/assets/software/<name>/` |
| What search engines show for a project | `src/data/search.ts` |
| Publications | `src/data/references.bib`, with the PDF in `public/assets/papers/` |
| Teaching and lecture links | `src/content/teaching/`, then `node scripts/sync-lectures.mjs` |
| Notes | `src/content/notes/` |
| Services | `src/data/services.ts` |
| Afoot's launch line and App Store link | `AFOOT` in `src/consts.ts` |
| Holidays on the opening page | the days in `src/data/holidays.ts`, the scenes in `src/scripts/holidays.ts`. See any day with `/?on=2027-02-06` |
| Where an old address goes | `redirects` in `astro.config.mjs` |
| The CVs | the two PDFs in `public/`, built elsewhere |
| Name, links and menus | `src/consts.ts` |
| Fonts | `src/styles/fonts.css` |

**Never change an address under `/teaching`.** Students use them.

To take a project off the site, remove it from all of the files above and redirect its old address.

`public/lwswg` is the Leisure Walking Systems Working Group's site: static pages styled by `css/custom.css`. It is finished and not updated.
`public/parm-x` is PARM-X's own site: four static pages, and a 3D model made by `scripts/build-parmx-model.py`. `latest.json` is written by `tools/release.sh` in the PARM-X repository. Installed copies read it, so never move it.
`public/shared` has the fonts, icons and map code that LWSWG and the note maps use. `scripts/share.sh` rebuilds it and copies it to the GEON repository.
The fonts are Hanken Grotesk and JetBrains Mono (SIL Open Font License 1.1), and the icons are Phosphor (MIT).
