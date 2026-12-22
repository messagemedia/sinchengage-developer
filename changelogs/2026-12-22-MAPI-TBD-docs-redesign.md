# MAPI-TBD: Restyle the API docs to match Sinch Engage

| Field | Value |
|-------|-------|
| **Date** | 2026-12-22 |
| **Branch** | feature-docs-redesign |
| **Author** | Chris Sos |
| **Type** | docs |
| **Breaking** | no |

## What Changed

- Applied the Sinch Brand Design System's Engage theme: Host Grotesk and DM Mono (self-hosted), Engage green intro panel, blue links and buttons, brand neutrals.
- Added a sticky header with the logo, main links and a Get started button, which opens in a new tab.
- Replaced the full-height dark right column with a white page and dark, rounded sample cards.
- Tightened the sidebar and moved HTTP methods to coloured text on the right.
- Added four quick-start cards to the intro: Authenticate, Send a message, Set up webhooks, Build with AI.
- `/` or Cmd/Ctrl+K now focuses search.
- Fixed letters cut off wrapped contact links in the intro, and long headings running under the Copy for LLM links.
- Code blocks in descriptions are now highlighted in the same colours as the request and response samples.
- Response rows use the brand status colours, and paragraphs starting "Note:" or "Warning:" show as callouts.
- Declared UTF-8 in the page, so dashes display correctly on servers that don't send a charset.
- Operations without a request body (such as Check delivery reports and most Email2SMS operations) now open on a readable Request tab instead of cURL. Operations with a body still open on Payload. HTML only; not in the published OpenAPI file.
- Example pickers in the request and response samples are now full-width light fields.
- Support in the header opens in a new tab and shows the new-tab icon. It and the intro contact link now go to the Help Centre home.
- The intro shows a Contact support link instead of the support email address, which is also removed from `info.contact` in the published OpenAPI file. Delivery Reports, Replies, Dedicated Numbers and Short Trackable Links Reports now link to Contact support too.
- The intro's Base URI section is now a table of regions, with the URIs as code instead of links. It tells readers to use the URI shown in their account under Settings > API Settings.
- Redrew the message flow diagram on Messages as an SVG in the Engage style, replacing `message-flow.png`, and gave it descriptive alt text.
- Rewrote the intro's Credentials section to say who can create an API key and where, with a link to the Creating new API credentials guide.
- Replaced emoji warnings with "Warning:" and "Important:" paragraphs, which show as callouts.
- Delivery Reports: the nested field list is now prose, with separate Delivery report statuses and Delivery report error codes sections.
- Status and code lists on Delivery Reports and Create webhook are now tables, with codes in numeric order. The meanings are unchanged.
- Added the missing `read` status to the Delivery Reports status table. It applies to RCS only.
- Added the missing blank line between headers and body in two sub-account HTTP examples. Apart from the description and contact changes above, the published OpenAPI, llms and Markdown files are unchanged.

## Why

The docs used ReDoc's default look, which was dated and did not match the product or sinch.com/engage.

## Affected Components

- `web`
- `spec/openapi.yaml`
- `spec/paths/messages`
- `spec/paths/webhooks`
- `spec/paths/replies`
- `docs/api`
- `scripts`
- `changelogs`

## Files Changed

### Source
- `web/index.html`
- `web/theme.css` (new; also holds the styles that were inline in `web/index.html`)
- `web/docs-ui.js` (new)
- `web/logo-one-line.svg` (new)
- `web/message-flow.svg` (new; replaces `web/message-flow.png`)
- `web/fonts/` (new)
- `scripts/copy-assets.mjs`
- `scripts/copy-docs.mjs`, `scripts/generate-llms-txt.mjs` (comments only)
- `scripts/add-doc-variants.mjs` (code block relabelling, Request samples)
- `spec/openapi.yaml`
- `spec/paths/messages/v1_messages.yaml`
- `spec/paths/webhooks/v1_webhooks_messages.yaml`
- `spec/paths/replies/v1_replies.yaml`
- `docs/api/source-address/index.md`
- `docs/api/messages/send-messages.md`
- `docs/api/messages/index.md`
- `docs/api/delivery-reports/index.md`
- `docs/api/delivery-reports/check-delivery-reports.md`
- `docs/api/webhooks-management/create-webhook.md`
- `docs/api/replies/check-replies.md`
- `docs/api/dedicated-numbers/index.md`
- `docs/api/short-trackable-links-reports/index.md`
- `README.md`

### Config / Dependencies
- `redocly.yaml` (`theme`, `scrollYOffset`)
