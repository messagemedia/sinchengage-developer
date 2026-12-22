# MAPI-TBD: Correct Contacts API response content types, query parameters and responses

| Field | Value |
|-------|-------|
| **Date** | 2026-12-22 |
| **Branch** | fix-contacts-response-content-type |
| **Author** | Chris Sos |
| **Type** | docs, lint, spec |
| **Breaking** | no |

## What Changed

- Contacts, contact lists and custom fields success responses (200 and 201) now declare `application/json` instead of `*/*`. ReDoc only shows samples for JSON content types, so these operations listed error responses only.
- Updated the content type in the matching Markdown pages.
- Confirm delivery reports, Confirm replies and Remove a number from the blacklist no longer declare a response body. The spec said `text/plain`, but these operations return a status code only.
- Lint now fails on request or response content types outside an allowed list in `redocly.yaml`, so a wildcard can't come back. CI runs lint on every pull request.
- The three Contacts list operations (`GET /v1/contacts/contacts`, `GET /v1/contacts/lists`, `GET /v1/contacts/custom-fields`) take plain query parameters, such as `?pageSize=50`, `?nextPageToken=...` and `?contactIds=...`. The spec previously had one `request` object, and the code samples sent `?request=...`. The API ignores that form: paging and filters have no effect, so the samples did not page or filter. The spec, code samples (all languages) and Markdown pages now document the plain parameters. The `Get*Request` schemas that described the object were removed.
- Adding a contact to a list (`POST /v1/contacts/lists/{listId}/contacts/{contactId}`) documents `201` only.
- Adding numbers to the blacklist (`POST /v1/number_authorisation/mt/blacklist`) documents `200`, not `201`, for new numbers and for numbers already listed.
- Creating a contact requires `subscriptionState` on each channel. The API rejects a channel without it.
- `ContactData` includes `email` (an empty string when not set). `ListData` no longer lists `alias` as required, because a list created without an alias omits the field.
- Added response examples for the Contacts success responses (contact, list, custom field and their pages). The values are made up and were built from live responses.

## Why

Readers couldn't see what a successful Contacts API call returns, and the documented query format did not work. Responses and examples were checked against the live API.

## Not Included

These were not verified against the live API, or the evidence was mixed. They are left as documented:

- Query arrays with more than one value (for example two `listIds`). Only one value was tested per filter.
- `listIds` on `GET /v1/contacts/lists`. Not tested.
- Whether unset fields are always present. Unset text fields (`lastName`, `alias`, `state`, `location`, `note`, `email`) returned empty strings, and `dateOfBirth` was omitted. This was tested on one or two records only.
- Field-level nullability for contacts and lists beyond the two cases above.
- Membership add returning `200`. Every add returned `201` in testing, including re-adding a removed member.
- `subscriptionState` on contact updates. Only contact creation was tested.
- `401` response body. The live API returns a JSON body. The shared `Unauthorized` component still declares no body, because it is used by every operation and only the Contacts endpoints were checked.
- Rate-limit (`429`), `403` and server (`5xx`) responses. Not triggered.
- `409` on the Contacts list endpoints. Not triggered.
- Confirm delivery reports and Confirm replies were checked only with random UUIDs. No real report or reply was confirmed.

## Affected Components

- `spec/paths/contacts`
- `spec/paths/delivery-reports`
- `spec/paths/replies`
- `spec/paths/number-authorisation`
- `spec/components/schemas/contacts`
- `spec/code_samples`
- `docs/api`
- `redocly.yaml`
- `changelogs`

## Files Changed

### Source
- `spec/paths/contacts/*.yaml` (8 files)
- `spec/components/schemas/contacts/` (`ContactData`, `ListData`, `CreateContactChannelRequest` changed; `GetContactsRequest`, `GetListsRequest`, `GetCustomFieldsRequest` removed)
- `spec/paths/delivery-reports/v1_delivery_reports_confirmed.yaml`
- `spec/paths/replies/v1_replies_confirmed.yaml`
- `spec/paths/number-authorisation/v1_number_authorisation_mt_blacklist.yaml` and `v1_number_authorisation_mt_blacklist_{number}.yaml`
- `spec/code_samples/*/api@v1@contacts@{contacts,lists,custom-fields}/get.*` (21 files, all seven languages)
- `docs/api/contacts/*.md` (get contacts, lists and custom fields pages, contact and list pages, membership)
- `docs/api/number-authorisation/add-one-or-more-numbers-to-your-blacklist.md`
- `docs/api/delivery-reports/confirm-delivery-reports-as-received.md`
- `docs/api/replies/confirm-replies-as-received.md`
- `docs/api/number-authorisation/remove-a-number-from-the-blacklist.md`

### Config / Dependencies
- `redocly.yaml` (`request-mime-type`, `response-mime-type`)
