# MAPI-2850: Redraw the message flow diagram as an SVG

| Field | Value |
|-------|-------|
| **Jira** | https://messagemedia.atlassian.net/browse/MAPI-2850 |
| **Date** | 2026-12-22 |
| **Branch** | feature-message-flow-svg |
| **Author** | Chris Sos |
| **Type** | docs |
| **Breaking** | no |

## What Changed

- Redrew the message flow diagram on Messages as an SVG in the Sinch Engage style, using the official logo and icons.
- Centred the diagram in the text column.
- Replaced the "Message Flow" alt text with a description of the flow.
- Removed `message-flow.png`, so its published URLs stop working.

## Why

The PNG was blurry and didn't match the redesigned docs.

## Affected Components

- `web`
- `spec/openapi.yaml`
- `docs/api/messages`
- `scripts`
- `changelogs`

## Files Changed

### Source
- `web/message-flow.svg` (new)
- `web/message-flow.png` (removed)
- `web/theme.css`
- `spec/openapi.yaml`
- `docs/api/messages/index.md`
- `scripts/copy-assets.mjs`
- `scripts/copy-docs.mjs`, `scripts/generate-llms-txt.mjs` (comments only)
- `README.md`
