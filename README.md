# ZirekHQ Documentation

[Project board](https://github.com/orgs/ZirekHQ/projects/1) — live roadmap and status for this repo's issues.

Aggregated Antora documentation site for the ZirekHQ organization, structured after
[compress4j/compress4j.github.io](https://github.com/compress4j/compress4j.github.io).

Each source repo owns its own docs under `docs/` (an Antora component: `docs/antora.yml` +
`docs/modules/ROOT/pages/*.adoc`). This repo only holds the playbook, UI, and build tooling
that stitches those components into one published site.

Currently a spike covering the components listed in `antora-playbook.yaml`. Add a repo by
adding a `content.sources` entry in `antora-playbook.yaml` and a `docs/antora.yml` in that repo.

## Versions

`extensions/doc-versions.js` overrides the `version:` in each component's `docs/antora.yml`:

- Every branch (`main`) publishes as **Next**, a prerelease. It is the default only while a component has no release.
- Only the newest `vX.Y.Z` tag of each major line publishes, as `X.x`. Below 1.0 each minor counts as a line (`0.2.x`).
- Other tags, such as betas (`v4.0.2-beta.1`), are skipped.
- `home` is unversioned.

Antora fails on a tag without `docs/`. When onboarding a repo, negate its older tags in `antora-playbook.yaml` (e.g. `'!v1.5.*'`).

```
make install   # npm i
make build     # antora --fetch antora-playbook.yaml
make serve     # serve build/site locally
```

---

## 💝 Support This Project

If this repository saves you time and effort, please consider supporting it!

- ⭐ [Star on GitHub](https://github.com/ZirekHQ/ZirekHQ.github.io)
- 🐦 [Share on Twitter](https://twitter.com/intent/tweet?text=ZirekHQ%20-%20screen%20readers%20and%20local%20neural%20TTS%20for%20under-served%20languages&url=https%3A%2F%2Fgithub.com%2FZirekHQ%2FZirekHQ.github.io)
- 💖 [Support on Open Collective](https://opencollective.com/zirek)

## Page template

Every page has the same header, menu, search, footer and dark-mode switch. They come from the docs UI bundle, with the site's own links in `supplemental-ui/partials/`. The landing page and the blog copy the header and footer from the built `404.html` (`scripts/layout.js`), so build the docs before `build:home` or `build:blog`.

## Menus

`extensions/menus.js` and the helpers in `supplemental-ui/helpers/` build the menus during the docs build:

- **Left menu of a project:** the order and groups come from its `docs/modules/ROOT/nav.adoc`. Write `xref:page.adoc[]` without a name and the menu uses the page's title, or its `:navtitle:`. A page that `nav.adoc` leaves out is added by itself: next to the other pages of its folder, or in a last group named "More". Put `:page-menu: hidden` in a page to keep it out.
- **Projects menu, its groups and logos:** from `data/projects.json` and `data/project-groups.json`, which the projects page uses too. The build stops if a docs component has no project there.
- **Learn and Community, in the header and footer:** from this repository's own `docs/modules/ROOT/nav.adoc`. Its last group is Community and the groups before it are Learn.

Links that lead outside the docs, such as Discussions, are in `supplemental-ui/partials/header-content.hbs` and `footer-content.hbs`.

## Landing page

`npm run build` also writes the landing page at `/`. `scripts/build-home.js` reads `data/projects.json`, fetches repository and release data from GitHub (set `GH_TOKEN` to avoid rate limits), and falls back to `data/snapshot.json` when GitHub is unreachable. The projects are on `/projects/` and the releases on `/releases/`, written by the same script; old links such as `/#dengjen` are sent there. Each build with live data rewrites the snapshot; commit it when it changes. The docs sit at the site root (`/home/`, `/<component>/<version>/`). `scripts/redirects.js` writes a small redirect page under `/en/` for every docs page, so links from before the move keep working; delete it once they have settled.

## Release highlights

`/releases/` has a card for the newest stable release of each project. Versions, dates, links and highlights come from GitHub. The site reads the highlights from a section of the release notes that looks like this:

```
## Highlights of 4.3

- **Pauses:** You can set the pause between sentences.
```

dengjen-nvda adds the section when it releases, from its `.github/release-highlights.md`. For a release without one, the page uses `data/highlights.json`:

```
"dengjen": { "series": "6.0", "items": [{ "title": "Older processors", "text": "The gRPC server now starts on x64 processors without AVX2." }] }
```

An entry shows for every release of its series, here `v6.0.x`. Without either, the card has no highlights, and the build prints which ones are missing. Write one to four, for the people who use the project, most important first.

## Blog

Each post is one file in `blog/posts/`, named `<slug>.en.adoc` or `<slug>.ku.adoc`. A translation has the same slug, and the two pages link to each other. The page address is `/blog/<lang>/<slug>/`. Posts appear on the blog page and in its sidebar by language, and the newest one is linked from the landing page.

```
= Title
:author: Name
:date: 2026-12-31
:description: One sentence for the blog page, search results and feeds.
:discussion: https://github.com/ZirekHQ/ZirekHQ.github.io/discussions/123
:draft:
```

- A post with `:draft:` is left out of the site and the feeds. Remove that line, and set the date, to publish it. This repository is public, so anyone can read a draft here.
- `:discussion:` is optional. It is where "Reply to this post" leads; without it the link opens Discussions.
- Mark Kurmanji words in an English post with `[.lang-ku]#word#`, so screen readers pronounce them as Kurmanji.
- To preview drafts, run `BLOG_DRAFTS=1 npm run build:home`, `BLOG_DRAFTS=1 npm run build:blog` and `npm run serve`.

The build writes RSS feeds with the full text of each post: `/blog/feed.xml` for all posts, and `/blog/en/feed.xml` and `/blog/ku/feed.xml` for one language. `/releases.xml` lists new releases.

Search covers the docs and the published posts. `extensions/blog-search.js` adds the posts to the index, and keeps accented letters, so `kurmancî` and `kurmanci` both find a Kurmanji post.

## Visit counter

The landing page and the blog load [GoatCounter](https://www.goatcounter.com), which sets no cookies; the docs pages are not counted. `scripts/home/render.js` holds the endpoint and the pinned script with its integrity hash. Change the script version and the hash together.

## Search engines

Antora writes a sitemap for the docs. `scripts/seo.js` adds the landing page, the projects and releases pages and the published blog posts, and names the sitemap in `robots.txt`. To verify the site in Google Search Console, put the `google….html` file it gives you in `home/`, which is copied to the site root.
