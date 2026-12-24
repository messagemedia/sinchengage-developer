# Basic Authentication

Every request requires an `Authorization` header in the following format:

```plain
Authorization: Basic Base64(api_key:api_secret)
```

Where the header consists of the `Basic` keyword followed by your Basic Authentication `api_key` and `api_secret` (created in Sinch Engage under **Settings > API Settings**), separated by a colon (`:`) and then Base64-encoded.

## Example request with Basic Authentication

```plain
POST /v1/messages HTTP/1.1
Host: eu.app.api.sinch.com
Accept: application/json
Content-Type: application/json
Authorization: Basic dGhpc2lzYWtleTp0aGlzaXNhc2VjcmV0Zm9ybW1iYXNpY2F1dGhyZXN0YXBp

{
  "messages": [
    {
      "content": "Hello World",
      "destination_number": "+61491570156",
      "format": "SMS"
    }
  ]
}
```

_Note: spaces are used as indentation in the body of the above request._

The `Host` header must match your account's regional instance: `eu.app.api.sinch.com` (EU), `au.app.api.sinch.com` (APAC), or `us.app.api.sinch.com` (US).

## Related

- [HMAC Authentication](hmac-authentication.md) — an alternative to Basic Auth using a request signature.
- [Sub-accounts](sub-accounts.md) — send on behalf of a sub-account using a parent account's credentials.

[← All guides](index.md)
