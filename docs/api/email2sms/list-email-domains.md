# List email domains

Returns the Email2SMS sender domains registered on your account, one page at a time.

| | |
|---|---|
| **Service** | [Email2SMS](index.md) |
| **Method** | `GET` |
| **URL** | `https://eu.app.api.sinch.com/v1/email2sms/email_domains` |
| **Operation ID** | `ListEmailDomains` |
| **Authentication** | Basic Auth, HMAC Auth |
| **Success** | `200` — A page of registered email domains. |
| **Optional** | `filter`, `page_token`, `page_size` query parameters |

## Authentication

- **Basic Auth**: HTTP Basic authentication using your API key as the username and API secret as the password. See the Basic Authentication guide tag.
- **HMAC Auth**: HMAC request signing. Place the full `hmac username=...` credential in the Authorization header. See the HMAC Authentication guide tag.

## Parameters

### Path parameters

None.

### Query parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `filter` | string | No | Returns only domains that match this text. Case-insensitive. Whitespace is not trimmed. |
| `page_token` | string | No | The `next_page_token` from the previous response. Omit on the first request. Treat the value as opaque: don't build or parse it. Removing entries while paging can invalidate a token, which returns 400. |
| `page_size` | integer | No | Maximum number of results per page. |

### Header parameters

None.

## Request body

None.

## Responses

| Status | Description | Schema |
|--------|-------------|--------|
| 200 | A page of registered email domains. | `Email domains page` |
| 400 | The request was invalid. | `Email2SMS error` |
| 401 | No valid authentication details were provided | None |

### 200 response schema

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `email_domains` | array of `Email domain` | No | The registered email domains on this page. |
| `pagination` | `Email2SMS pagination` | No |  |

#### `pagination` schema (`Email2SMS pagination`)

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `next_page_token` | string | No | Pass this value as `page_token` to retrieve the next page. Omitted when there are no more pages. Treat as opaque. |
| `page_size` | integer | No | The page size used for this response. |

### Example 200 response

```json
{
  "email_domains": [
    {
      "domain": "example.com",
      "created": "2026-01-15T03:21:09Z"
    },
    {
      "domain": "example.org",
      "created": "2026-02-03T22:05:41Z"
    }
  ],
  "pagination": {
    "next_page_token": "YWxlcnRzQGV4YW1wbGUuY29t",
    "page_size": 20
  }
}
```

### 400 response schema

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `message` | string | Yes | What went wrong. |
| `details` | array of strings | No | Further detail on what was invalid. Not always present. |

### Example 400 response

```json
{
  "message": "Request failed to parse correctly. Please ensure input is valid and try again.",
  "details": [
    "Address 'not-an-email' is not a valid email address"
  ]
}
```

## Examples

### HTTP

```plain
GET /v1/email2sms/email_domains?page_size=20 HTTP/1.1
Host: eu.app.api.sinch.com
Authorization: Basic dGhpc2lzYWtleTp0aGlzaXNhc2VjcmV0Zm9ybW1iYXNpY2F1dGhyZXN0YXBp
Accept: application/json
```

### cURL

```bash
API_KEY="YOUR_API_KEY"
API_SECRET="YOUR_API_SECRET"
API_HOST="https://eu.app.api.sinch.com"
PAGE_SIZE="20"

# HMAC authentication is also supported instead of Basic
BASIC_AUTH=$(printf '%s' "${API_KEY}:${API_SECRET}" | base64 | tr -d '\n')
curl -sS -X GET "${API_HOST}/v1/email2sms/email_domains?page_size=${PAGE_SIZE}" \
  -H "Authorization: Basic ${BASIC_AUTH}" \
  -H "Accept: application/json"
```

## Error handling

- **400 Bad Request**: The request was invalid.
- **401 Unauthorized**: Verify the authentication credentials on the request.

## Related endpoints

- [Register an email domain](register-an-email-domain.md)
- [Remove all email domains](remove-all-email-domains.md)
- [Get an email domain](get-an-email-domain.md)
- [Remove an email domain](remove-an-email-domain.md)

## Specification details

Returns the Email2SMS sender domains registered on your account, one page at a time.

[← Email2SMS](index.md)
