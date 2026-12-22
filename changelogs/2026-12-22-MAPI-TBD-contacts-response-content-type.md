# MAPI-TBD: Correct response content types and show Contacts success responses

| Field | Value |
|-------|-------|
| **Date** | 2026-12-22 |
| **Branch** | fix-contacts-response-content-type |
| **Author** | Chris Sos |
| **Type** | docs, lint |
| **Breaking** | no |

## What Changed

- Contacts, contact lists and custom fields success responses (200 and 201) now declare `application/json` instead of `*/*`. ReDoc only shows samples for JSON content types, so these operations listed error responses only.
- Updated the content type in the matching Markdown pages.
- Confirm delivery reports, Confirm replies and Remove a number from the blacklist now declare `application/json` instead of `text/plain`. Remove a number also described its response as a binary string; it is now an object.
- Lint now fails on request or response content types outside an allowed list in `redocly.yaml`, so a wildcard can't come back. CI runs lint on every pull request.

## Why

Readers couldn't see what a successful Contacts API call returns.

## Not Included

These need checking against the live API first:

- The fields returned by the two confirm operations and Remove a number. The spec has never listed any, so their samples show an empty object.
- Realistic Contacts response examples. The samples shown now are generated from the schemas.
- How the three list operations take their query options. The spec has one `request` object, which implies separate parameters such as `?pageSize=50`, but the code samples send `?request=...`.

## Affected Components

- `spec/paths/contacts`
- `spec/paths/delivery-reports`
- `spec/paths/replies`
- `spec/paths/number-authorisation`
- `docs/api`
- `redocly.yaml`
- `changelogs`

## Files Changed

### Source
- `spec/paths/contacts/*.yaml` (8 files)
- `spec/paths/delivery-reports/v1_delivery_reports_confirmed.yaml`
- `spec/paths/replies/v1_replies_confirmed.yaml`
- `spec/paths/number-authorisation/v1_number_authorisation_mt_blacklist_{number}.yaml`
- `docs/api/contacts/*.md` (14 files)
- `docs/api/delivery-reports/confirm-delivery-reports-as-received.md`
- `docs/api/replies/confirm-replies-as-received.md`
- `docs/api/number-authorisation/remove-a-number-from-the-blacklist.md`

### Config / Dependencies
- `redocly.yaml` (`request-mime-type`, `response-mime-type`)
