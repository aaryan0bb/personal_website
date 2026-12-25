# aaryangoyal.com

My personal site: a small desktop you can poke at, and a blog. Built with [Astro](https://astro.build), hosted on GitHub Pages.

## Change things

- **Words, links, sticky note, widgets:** `src/site.config.ts`
- **A new blog post:** add `src/content/blog/my-post.md` with this frontmatter, then push. The file name becomes the URL (`/blog/my-post/`).

  ```md
  ---
  title: My post
  description: One line about it.
  pubDate: 2027-01-05
  tags: [rl]
  draft: false
  cover: ./my-post.png      # optional picture, next to the file
  coverAlt: What the picture shows
  ---
  ```
  Tags become the clickable categories on the blog page.
- **Blog views:** the list page has three views (List, Cards, Pinboard) in `src/pages/blog/index.astro`; visitors switch with the buttons and the choice is remembered. Posts are read in the Reader layout (`src/pages/blog/[...slug].astro`) with contents, progress line, reading time and footnote previews.
  Drafts (`draft: true`) show in `npm run dev` and never on the live site.
- **The desktop itself:** `src/scripts/desktop.js` and `src/styles/desktop.css`. The wallpaper is a bonsai on a windblown dune with faint ripple lines behind; the tree's size is `TREE_SHARE` near the top of the wallpaper section.
- **Colours (two presets, Lab notebook and Quiet signature):** `src/styles/presets.css`. Visitors switch in Special → Desktop….

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```

Every push to `main` deploys through `.github/workflows/deploy.yml`.

Credits are in `THIRD_PARTY_NOTICES.md`.
