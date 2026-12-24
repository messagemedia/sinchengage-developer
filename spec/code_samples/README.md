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

Lint runs each sample, and each cURL example under `docs/api`, with a stand-in for `curl` that records the request instead of sending it. CI fails if:

- an operation has no sample, no Markdown page or no cURL example on its page
- a sample has no operation, or is in another language
- the script fails, for example because of a syntax error or a variable that isn't set
- the method, host, path or a query parameter isn't the one in the spec
- there is no `Authorization` header with credentials
- a request body is missing, isn't valid JSON or has no `Content-Type: application/json` header

It doesn't check body fields against the schema, or whether the API accepts the request. Try a new sample against the API before you publish it.
