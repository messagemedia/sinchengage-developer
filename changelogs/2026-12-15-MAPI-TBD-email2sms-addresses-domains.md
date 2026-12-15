# MAPI-TBD: Document Email2SMS email address and domain endpoints

| Field | Value |
|-------|-------|
| **Jira** | TBD |
| **Date** | 2026-12-15 |
| **Branch** | feature-email2sms-addresses-domains |
| **Author** | Chris Sos |
| **Type** | docs |
| **Breaking** | no |

## What Changed

- New Email2SMS tag under Accounts with nine operations: list, get, register and remove for both sender email addresses (`/v1/email2sms/email_addresses`) and sender domains (`/v1/email2sms/email_domains`), plus remove all domains with a warning (`DELETE /v1/email2sms/email_domains`).
- Sub-accounts guide, spec and llms curation now list Email2SMS as supporting the `Account` header, and say lists are per account.
- Markdown docs for the new tag (`docs/api/email2sms`): an overview page and one page per operation, each with an HTTP request and cURL example, registered in the docs index, llms curation and page actions.
- cURL code samples for all nine operations. Other languages are not included.
- List endpoints document `filter`, `page_token` and `page_size` (5 to 100, default 20) and the `pagination` object.

## Why

Email2SMS had no public API reference.

## Affected Components

- `docs/api/email2sms`
- `docs/api/index.md`
- `spec/openapi.yaml`
- `docs/guides/sub-accounts.md`
- `docs` (llms-curation)
- `spec/paths/email2sms`
- `spec/components/schemas/email2sms`
- `spec/code_samples/curl`
- `web`
