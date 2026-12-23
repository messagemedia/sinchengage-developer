# cURL samples

Every operation has one cURL sample. `scripts/inject-code-samples.mjs` adds it to the published OpenAPI file and the docs page as [`x-codeSamples`](https://redocly.com/docs-legacy/api-reference-docs/specification-extensions/x-code-samples) at build time.

Only cURL is published. It works for any language, and there is one file to update when a request changes.

## Add or change a sample

1. Create or edit `curl/<path>/<verb>.sh`. `<path>` is the API path without the first `/`, and with every other `/` replaced by `@`:
   - `curl/v1@messages/post.sh` → `POST /v1/messages`
   - `curl/v1@messages@{messageId}/get.sh` → `GET /v1/messages/{messageId}`
2. Update the cURL example on the endpoint's Markdown page under `docs/api`. "Copy for LLM", `llms-full.txt` and AI tools read that page.
3. Run `npm run lint`.

Copy an existing sample to start from. Use Basic Authentication, the placeholders `YOUR_API_KEY`, `YOUR_API_SECRET` and `YOUR_API_HOST`, and `BODY=$(cat <<'EOF' ... EOF)` with `-d "${BODY}"` for a JSON body.

`curl/v1@messages/post.sh` is also the template for the Send SMS, MMS, TTS and RCS samples (`scripts/add-doc-variants.mjs`).

## What lint checks

CI fails if:

- an operation has no sample, or a sample has no operation
- a sample's method or URL doesn't match its operation
- a sample has a shell syntax error or an invalid JSON body
- an operation has no Markdown page, or its page has no cURL example
- there are samples in another language

Nothing is sent to the API, so try a new sample yourself before you publish it.
