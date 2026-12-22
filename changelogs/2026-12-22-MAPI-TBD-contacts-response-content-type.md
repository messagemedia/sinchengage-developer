# MAPI-TBD: Show success responses for the Contacts API

| Field | Value |
|-------|-------|
| **Date** | 2026-12-22 |
| **Branch** | fix-contacts-response-content-type |
| **Author** | Chris Sos |
| **Type** | docs |
| **Breaking** | no |

## What Changed

- Contacts, contact lists and custom fields success responses (200 and 201) now declare `application/json` instead of `*/*`. ReDoc only shows samples for JSON content types, so these operations listed error responses only.
- Updated the content type in the matching Markdown pages.

## Why

Readers couldn't see what a successful Contacts API call returns.

## Not Included

These need checking against the live API first:

- Realistic response examples. The samples shown now are generated from the schemas.
- How the three list operations take their query options. The spec has one `request` object, which implies separate parameters such as `?pageSize=50`, but the code samples send `?request=...`.

## Affected Components

- `spec/paths/contacts`
- `docs/api/contacts`
- `changelogs`

## Files Changed

### Source
- `spec/paths/contacts/*.yaml` (8 files)
- `docs/api/contacts/*.md` (14 files)
