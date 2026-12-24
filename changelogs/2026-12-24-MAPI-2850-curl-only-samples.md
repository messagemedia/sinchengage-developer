# MAPI-2850: Publish only cURL samples, and align the LLM files

| Field | Value |
|-------|-------|
| **Jira** | https://messagemedia.atlassian.net/browse/MAPI-2850 |
| **Date** | 2026-12-24 |
| **Branch** | feature-curl-only-samples |
| **Author** | Chris Sos |
| **Type** | docs |
| **Breaking** | no |

## What Changed

- Removed the C#, Java, JavaScript, PHP, Python and Ruby samples from the docs page and from `x-codeSamples` in the published `openapi.yaml` and `openapi.json`. Every operation keeps its cURL sample.
- Removed the JavaScript examples from the Markdown pages, and so from `llms-full.txt` and "Copy for LLM". JSON examples that were labelled as JavaScript are now labelled as JSON.
- Fixed a missing comma in the Get status of a sender address request example.
- Removed the sample smoke tests (`local/sample-smoke`), which ran samples in Docker against a real host.
- `npm run lint`, and so CI, now fails if an operation has no cURL sample or no Markdown page with a cURL example. It also runs every sample and Markdown example with a stand-in for `curl`, and fails if the script doesn't run or the method, URL or query parameter names don't match the spec, the `Authorization` header is missing or the body isn't valid JSON. Nothing is sent to the API.
- `llms.txt` and the RCS pages now say that `suggestions` isn't supported with `rich_content`.
- `llms.txt` now follows the llmstxt.org format. Base URLs, authentication, response and channel rules come before the first section, because parsers ignore prose inside sections. It also links to the OpenAPI files and `llms-full.txt`, and no longer mentions JavaScript examples.
- `llms.txt` no longer has the `code-samples` and `channel-selection` sections or `<a id>` anchors. `llms-full.txt` keeps its anchors and now shows each page's full URL.
- The build fails if a service isn't linked from `llms.txt`.
- Added a `text/markdown` discovery tag for the API reference.
- Basic Authentication now says where to create an API key, instead of saying support supplies it.
- Rewrote the Contacts introduction to explain contacts, lists and custom fields. It said there were two resources but listed three.

## Why

Most pages showed seven languages and others only cURL. One sample per operation is consistent, and easier to keep correct for the teams that contribute to these docs.

## Affected Components

- `spec/code_samples`
- `spec/openapi.yaml`
- `docs`
- `scripts`
- `web/index.html`
- `local`
