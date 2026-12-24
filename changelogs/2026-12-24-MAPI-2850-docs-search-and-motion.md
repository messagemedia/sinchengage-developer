# MAPI-2850: New docs search panel and smoother navigation

| Field | Value |
|-------|-------|
| **Jira** | https://messagemedia.atlassian.net/browse/MAPI-2850 |
| **Date** | 2026-12-24 |
| **Branch** | feature-message-flow-svg |
| **Author** | Chris Sos |
| **Type** | docs |
| **Breaking** | no |

## What Changed

- Moved search from the sidebar to the header. It opens a panel, also with Cmd/Ctrl+K or `/`, which the header now shows.
- Search covers endpoint names, methods, paths, field names and page text, and shows why each result matched. It no longer highlights matches in the page.
- An empty search lists recently opened pages (kept in the browser only) and suggestions. A search with no results links to the Help Centre.
- Search is now available on small screens without opening the menu.
- Choosing a heading glides to it instead of jumping. For a far heading only the last stretch is animated.
- Sidebar groups open and close smoothly, and the chosen item stays where it is while they do.
- The page shows and can be used before ReDoc's script has loaded. It used to wait for that script, then draw everything a second time. If the script can't be loaded, the page still works as a plain document.
- The quick-start cards and contact links in the intro are part of the page, instead of being added after it loads.
- Links to an endpoint land on its heading, including when ReDoc loads late.
- After following a link to a section, Tab and screen readers continue from that section.
- The contact and licence links in the intro open in a new tab.
- Animations are off when the reader prefers reduced motion.
- Removed the Features section (De-Duplication, Social Sending, Familiar Sender, Character Converter) from the intro and from `info.description` in the published OpenAPI file. Links to `#section/Features` now open the top of the page.
- Fixed two HMAC Authentication examples: a stray space in `headers  =`, which made the header invalid when copied, and stray backticks after the signature in the example without a body.
- The header links are hidden below 1000px instead of 900px, to make room for search.

## Why

The page was blank until a third-party script had loaded, and content appeared late. Jumping between sections was abrupt, search results were cramped in the sidebar, and the Features section describes general platform features rather than the API.

## Affected Components

- `web`
- `spec/openapi.yaml`
- `scripts`
- `changelogs`

## Files Changed

### Source
- `web/smooth-nav.js` (new)
- `web/redoc-start.js` (new)
- `web/intro-extras.html` (new)
- `scripts/prepare-html.mjs` (new)
- `web/search.js` (new)
- `web/index.html`
- `web/theme.css`
- `web/docs-ui.js`
- `web/llm-actions.js` (watches only ReDoc's content for changes)
- `spec/openapi.yaml`
- `scripts/copy-assets.mjs`
- `README.md`

### Config / Dependencies
- `redocly.yaml` (`disableSearch`)
- `package.json` (`build-docs` runs `prepare-html.mjs`)
