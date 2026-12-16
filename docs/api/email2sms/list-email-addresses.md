# List email addresses

Returns the Email2SMS sender email addresses registered on your account, one page at a time.

| | |
|---|---|
| **Service** | [Email2SMS](index.md) |
| **Method** | `GET` |
| **URL** | `https://eu.app.api.sinch.com/v1/email2sms/email_addresses` |
| **Operation ID** | `ListEmailAddresses` |
| **Authentication** | Basic Auth, HMAC Auth |
| **Success** | `200` — A page of registered email addresses. |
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
| `filter` | string | No | Returns only addresses that contain this text. Case-insensitive. Leading and trailing whitespace is ignored. |
| `page_token` | string | No | The `next_page_token` from the previous response. Omit on the first request. Treat the value as opaque: don't build or parse it. Removing entries while paging can invalidate a token, which returns 400. |
| `page_size` | integer | No | Maximum number of results per page. |

### Header parameters

None.

## Request body

None.

## Responses

| Status | Description | Schema |
|--------|-------------|--------|
| 200 | A page of registered email addresses. | `Email addresses page` |
| 400 | The request was invalid. | `Email2SMS error` |
| 401 | No valid authentication details were provided | None |

### 200 response schema

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `email_addresses` | array of `Email address` | No | The registered email addresses on this page. |
| `pagination` | `Email2SMS pagination` | No |  |

#### `pagination` schema (`Email2SMS pagination`)

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `next_page_token` | string | No | Pass this value as `page_token` to retrieve the next page. Omitted when there are no more pages. Treat as opaque. |
| `page_size` | integer | No | The page size used for this response. |

### Example 200 response

```json
{
  "email_addresses": [
    {
      "address": "alerts@example.com",
      "created": "2026-01-15T03:21:09Z"
    },
    {
      "address": "notifications@example.org",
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
GET /v1/email2sms/email_addresses?page_size=20 HTTP/1.1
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
curl -sS -X GET "${API_HOST}/v1/email2sms/email_addresses?page_size=${PAGE_SIZE}" \
  -H "Authorization: Basic ${BASIC_AUTH}" \
  -H "Accept: application/json"
```

## Error handling

- **400 Bad Request**: The request was invalid.
- **401 Unauthorized**: Verify the authentication credentials on the request.

## Related endpoints

- [Register an email address](register-an-email-address.md)
- [Get an email address](get-an-email-address.md)
- [Remove an email address](remove-an-email-address.md)

## Specification details

Returns the Email2SMS sender email addresses registered on your account, one page at a time.

[← Email2SMS](index.md)
