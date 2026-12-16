# Remove an email address

Removes one registered Email2SMS sender email address from your account.

| | |
|---|---|
| **Service** | [Email2SMS](index.md) |
| **Method** | `DELETE` |
| **URL** | `https://eu.app.api.sinch.com/v1/email2sms/email_addresses/{email}` |
| **Operation ID** | `DeleteEmailAddress` |
| **Authentication** | Basic Auth, HMAC Auth |
| **Success** | `204` — The email address was removed. |
| **Required** | `email` path parameter |

## Authentication

- **Basic Auth**: HTTP Basic authentication using your API key as the username and API secret as the password. See the Basic Authentication guide tag.
- **HMAC Auth**: HMAC request signing. Place the full `hmac username=...` credential in the Authorization header. See the HMAC Authentication guide tag.

## Parameters

### Path parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `email` | string | Yes | The email address to remove. Must be a valid email address and must not contain `*`. |

### Query parameters

None.

### Header parameters

None.

## Request body

None.

## Responses

| Status | Description | Schema |
|--------|-------------|--------|
| 204 | The email address was removed. | None |
| 400 | The request was invalid. | `Email2SMS error` |
| 401 | No valid authentication details were provided | None |
| 404 | The address is not registered on your account. | `Email2SMS error` |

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

### 404 response schema

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `message` | string | Yes | What went wrong. |
| `details` | array of strings | No | Further detail on what was invalid. Not always present. |

### Example 404 response

```json
{
  "message": "Address 'alerts@example.com' is not registered"
}
```

## Examples

### HTTP

```plain
DELETE /v1/email2sms/email_addresses/alerts@example.com HTTP/1.1
Host: eu.app.api.sinch.com
Authorization: Basic dGhpc2lzYWtleTp0aGlzaXNhc2VjcmV0Zm9ybW1iYXNpY2F1dGhyZXN0YXBp
Accept: application/json
```

### cURL

```bash
API_KEY="YOUR_API_KEY"
API_SECRET="YOUR_API_SECRET"
API_HOST="https://eu.app.api.sinch.com"
EMAIL="alerts@example.com"

# HMAC authentication is also supported instead of Basic
BASIC_AUTH=$(printf '%s' "${API_KEY}:${API_SECRET}" | base64 | tr -d '\n')
curl -sS -X DELETE "${API_HOST}/v1/email2sms/email_addresses/${EMAIL}" \
  -H "Authorization: Basic ${BASIC_AUTH}" \
  -H "Accept: application/json"
```

## Error handling

- **400 Bad Request**: The request was invalid.
- **401 Unauthorized**: Verify the authentication credentials on the request.
- **404 Not Found**: The address is not registered on your account.

## Related endpoints

- [List email addresses](list-email-addresses.md)
- [Register an email address](register-an-email-address.md)
- [Get an email address](get-an-email-address.md)

## Specification details

Removes one registered Email2SMS sender email address from your account.

[← Email2SMS](index.md)
