# Email2SMS

Manage the sender email addresses and domains registered for Email2SMS on your account.

## Base URLs

| Environment | URL |
|-------------|-----|
| EU instance | `https://eu.app.api.sinch.com` |
| APAC instance | `https://au.app.api.sinch.com` |
| US instance | `https://us.app.api.sinch.com` |

## Choose an endpoint

| Goal | Endpoint |
|------|----------|
| List registered sender email addresses | [List email addresses](list-email-addresses.md) |
| Register a sender email address | [Register an email address](register-an-email-address.md) |
| Look up one registered email address | [Get an email address](get-an-email-address.md) |
| Remove a sender email address | [Remove an email address](remove-an-email-address.md) |
| List registered sender domains | [List email domains](list-email-domains.md) |
| Register a sender domain | [Register an email domain](register-an-email-domain.md) |
| Remove every sender domain on the account (use with care) | [Remove all email domains](remove-all-email-domains.md) |
| Look up one registered domain | [Get an email domain](get-an-email-domain.md) |
| Remove one sender domain | [Remove an email domain](remove-an-email-domain.md) |

## Endpoints

| Endpoint | Method | Path | Description |
|----------|--------|------|-------------|
| [List email addresses](list-email-addresses.md) | `GET` | `/v1/email2sms/email_addresses` | Returns the Email2SMS sender email addresses registered on your account, one page at a time. |
| [Register an email address](register-an-email-address.md) | `POST` | `/v1/email2sms/email_addresses` | Registers an Email2SMS sender email address on your account. |
| [Get an email address](get-an-email-address.md) | `GET` | `/v1/email2sms/email_addresses/{email}` | Returns one registered Email2SMS sender email address. |
| [Remove an email address](remove-an-email-address.md) | `DELETE` | `/v1/email2sms/email_addresses/{email}` | Removes one registered Email2SMS sender email address from your account. |
| [List email domains](list-email-domains.md) | `GET` | `/v1/email2sms/email_domains` | Returns the Email2SMS sender domains registered on your account, one page at a time. |
| [Register an email domain](register-an-email-domain.md) | `POST` | `/v1/email2sms/email_domains` | Registers an Email2SMS sender domain on your account. |
| [Remove all email domains](remove-all-email-domains.md) | `DELETE` | `/v1/email2sms/email_domains` | Warning: this removes every sender domain registered on your account. |
| [Get an email domain](get-an-email-domain.md) | `GET` | `/v1/email2sms/email_domains/{domain}` | Returns one registered Email2SMS sender domain. |
| [Remove an email domain](remove-an-email-domain.md) | `DELETE` | `/v1/email2sms/email_domains/{domain}` | Removes one registered Email2SMS sender domain from your account. |

## Specification details

Results are for your account. Each sub-account is treated separately: use the `Account` header with a parent-level API key to list a sub-account's addresses and domains (see [Sub-accounts](../../guides/sub-accounts.md)). A parent account's lists do not include sub-account entries.

List endpoints are paged. Pass `next_page_token` from a response as `page_token` to get the next page. The token is omitted on the last page.

**Warning:** `DELETE /v1/email2sms/email_domains` with no domain removes every domain on the account.

[← All services](../index.md)
