# Static copy for Netlify

Netlify only hosts plain files, so the site on Netlify is a copy of every page,
made from the local site (Next.js plus the local WordPress).

## Build

WordPress must be running at http://localhost:8890. Then, from the project root:

    ./scripts/demo/build.sh

Set `DEMO_URL` if the Netlify address changes (default https://associacao-hokkaido.netlify.app).
The copy goes to `./demo`.

## Deploy

The Netlify site is linked to this repo and publishes the `demo` folder (see `netlify.toml`).
After a build:

    git add demo && git commit -m "Update static site" && git push

## What works

- Every page, photo, gallery and the old addresses from the previous website.
- Photos are resized by Netlify's image service.
- The contact form shows a note pointing to WhatsApp, since there is no server to send it.
- Search engines are told not to index this copy.

Content changes made in WordPress show up only after a new build and push.
