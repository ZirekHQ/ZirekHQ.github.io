# Contributing to ZirekHQ Documentation

This repo aggregates the ZirekHQ organization's docs into one [Antora](https://antora.org/)
site. It only holds the playbook, UI overrides, and build tooling — each product repo
(`dengjen`, `dengjen-nvda`, ...) owns its own content under its own `docs`.

Contributions are welcome.

## Reporting a bug

Open an issue at <https://github.com/ZirekHQ/ZirekHQ.github.io/issues/new/choose>. For a
broken or missing *content* page, check whether it belongs to this repo (the `home`
component, under `docs`) or to the product repo that owns it — if it's product content,
file the issue there instead.

## Suggesting a feature

Open an issue describing the problem you're trying to solve, not just the proposed
change — that often surfaces a simpler fix.

## Development setup

Requires Node.js. From the repo root:

```bash
make install   # npm i
make build     # Antora build (antora-playbook.yaml) into build/site
make serve     # serve build/site locally
```

`make build` fetches every component repo listed in `antora-playbook.yaml`'s
`content.sources`, so the first build needs network access.

## Adding a new component

Each product repo owns its own docs as an Antora component (`docs/antora.yml` +
`docs/modules/ROOT/pages/*.adoc`). To onboard a repo here, add a `content.sources`
entry for it in `antora-playbook.yaml` — see the existing `dengjen` and
`dengjen-nvda` entries for the shape.

## Submitting a PR

- **Commit messages**: short imperative subject line (e.g. "Add search index",
  "Fix broken nav link") — matches the existing history, no type prefix required.
- **Branch naming**: a short descriptive slug, e.g. `add-search`, `fix-nav-link`.
- **No `Co-Authored-By` trailers.**
- Link any related issue in the PR description (`Closes #N`).

## Deploying

Deployment is automatic: pushing to `main` runs `workflows/deploy.yaml`, which
builds the site with Antora and publishes it to GitHub Pages. There's no separate
release/tagging step for this repo.

## Org rules

Every ZirekHQ repository follows the [org rules](https://github.com/ZirekHQ/.github/blob/main/AGENTS.md): nothing derived from eSpeak NG outside espeak-ng-oxide and the current Kurmanji data in eDeng's `edeng-kmr`, pronunciation rules and word lists in eDeng, a named source and licence for every language data file, and one owning repository per feature. The [decision records](https://github.com/ZirekHQ/.github/blob/main/docs/decisions/README.md) explain why.
