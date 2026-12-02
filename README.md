# CallPrep API Documentation

This repository contains the documentation for the CallPrep API,
built with [Mintlify](https://mintlify.com).

## Local development

Install the Mintlify CLI:

```bash
npm install -g mintlify
```

Run locally:

```bash
mintlify dev
```

Open [http://localhost:3000](http://localhost:3000).

## Check pages before merging

Mintlify does not build pull requests, and one page it cannot parse stops the
whole deploy after merge (for example `<2s` in text, which MDX reads as a tag).
The **MDX check** workflow compiles every page on each pull request. To run it
locally:

```bash
npm install --no-save @mdx-js/mdx@3.1.1 remark-gfm@4.0.1
node scripts/check-mdx.mjs
```

Mintlify publishes every `.md` and `.mdx` file as a page, linked or not.
Internal notes (`SCREENSHOTS.md`, `VIDEOS.md`, `TO_DO.md`, this README) are
listed in `.mintignore`, so they stay off the site. A new internal note goes
there too.

## Structure

```
├── docs.json                    # Mintlify configuration and navigation
├── openapi.yaml                 # OpenAPI 3.1 spec (auto-generates API reference)
├── introduction/
│   ├── overview.mdx
│   ├── quickstart.mdx
│   └── how-it-works.mdx
├── authentication/
├── api-reference/               # Generated from openapi.yaml
├── guides/
├── integrations/
├── sdks/
├── plans/
├── changelog/
└── support/
```

## Deployment

Mintlify auto-deploys from the `main` branch on every push.
The docs are available at [docs.callprep.app](https://docs.callprep.app).

## Adding a new page

1. Create a `.mdx` file in the appropriate directory
2. Add the path to `docs.json` under `navigation`
3. Push to `main`

## Updating the API reference

Edit `openapi.yaml` — Mintlify will regenerate the API reference automatically.

## Writing style

- Use active voice
- Keep examples runnable (real base URL, realistic data)
- Mark future features with `<Note>Coming soon</Note>`
- Use `<Tip>` for best practices, `<Warning>` for gotchas
