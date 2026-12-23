# urafique.com

Personal research website for M. Usman Rafique, built with Jekyll and hosted on GitHub Pages.

## Content Structure

Structured site data lives in `_data/` so updates stay in sync across the homepage, publications, projects, experience, and CV pages:

- `_data/navigation.yml` — Top-level navigation (`Publications`, `Projects`, `Writing`, `Experience`, `CV`).
- `_data/projects.yml` — Featured research & open-source entries for the homepage and `/portfolio/`.
- `_data/publications.yml` — Complete reconciled bibliography for `/publications/` and `/cv/`.
- `_data/experience.yml` — Industry experience, earlier academic roles, education, service, and technical areas for `/`, `/experience/`, and `/cv/`.

Static downloads (including `files/CV.pdf`) live under `files/`. The theme uses automatic system Light/Dark mode (`prefers-color-scheme`) with zero homepage JavaScript and self-hosted `Source Serif 4` headings (`_sass/_revamp.scss`, `_sass/_syntax.scss`).

## Local Build & Verification

Build with the GitHub Pages Jekyll stack using Docker (`ruby:3.1` with a persistent `jekyll-gems` volume):

```bash
mkdir -p /tmp/jekyll-env && cp Gemfile /tmp/jekyll-env/Gemfile
docker run --rm \
  -v /tmp/jekyll-env:/env \
  -v "$(pwd)":/site \
  -v jekyll-gems:/usr/local/bundle \
  -w /site ruby:3.1 \
  bash -c "BUNDLE_GEMFILE=/env/Gemfile bundle exec jekyll build --safe"
```

Preview locally:

```bash
python3 -m http.server 4010 --bind 127.0.0.1 --directory _site
```

Run static and browser/accessibility checks:

```bash
python3 scripts/check_site.py
SITE_URL=http://127.0.0.1:4010 NODE_PATH=/tmp/site-qa/node_modules node scripts/browser-check.cjs
```

## License & Attribution

Originally bootstrapped from the AcademicPages / Minimal Mistakes Jekyll template (MIT License; see `LICENSE.md`).
