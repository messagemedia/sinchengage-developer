# Sub-accounts

## Performing actions on behalf of sub-accounts

Using API keys at the parent account level, you can perform actions on behalf of a sub-account.

This feature is supported by the Messages, Replies, Delivery Reports, Webhooks and Email2SMS APIs. Source Address also supports it, on all of its endpoints (see its own documentation).

Each sub-account is treated separately. Email2SMS lists for a parent account do not include sub-account entries, so list each sub-account with its own `Account` header.

To do this, include a header key `Account` with the sub-account ID as the value. For example:

```plain
Account: mySubAccount
```

## Example request sending from a sub-account

```plain
POST /v1/messages HTTP/1.1
Host: eu.app.api.sinch.com
Accept: application/json
Content-Type: application/json
Authorization: Basic dGhpc2lzYWtleTp0aGlzaXNhc2VjcmV0Zm9ybW1iYXNpY2F1dGhyZXN0YXBp
Account: SubAccount

{
  "messages": [
    {
      "content": "Hello World",
      "destination_number": "+61491570156",
      "delivery_report": true
    }
  ]
}
```

The `Host` header must match your account's regional instance: `eu.app.api.sinch.com` (EU), `au.app.api.sinch.com` (APAC), or `us.app.api.sinch.com` (US).

This is different from **creating or deleting** sub-accounts. Reseller account
lifecycle (create sub-account, add Sinch Engage users, delete account) is documented
under [Account Management](../api/account-management/index.md).

## Related

- [Basic Authentication](basic-authentication.md)
- [HMAC Authentication](hmac-authentication.md)
- [Account Management](../api/account-management/index.md)

[← All guides](index.md)
