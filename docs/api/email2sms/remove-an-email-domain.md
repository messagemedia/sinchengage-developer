# Remove an email domain

Removes one registered Email2SMS sender domain from your account.

| | |
|---|---|
| **Service** | [Email2SMS](index.md) |
| **Method** | `DELETE` |
| **URL** | `https://eu.app.api.sinch.com/v1/email2sms/email_domains/{domain}` |
| **Operation ID** | `DeleteEmailDomain` |
| **Authentication** | Basic Auth, HMAC Auth |
| **Success** | `204` — The domain was removed. |
| **Required** | `domain` path parameter |

## Authentication

- **Basic Auth**: HTTP Basic authentication using your API key as the username and API secret as the password. See the Basic Authentication guide tag.
- **HMAC Auth**: HMAC request signing. Place the full `hmac username=...` credential in the Authorization header. See the HMAC Authentication guide tag.

## Parameters

### Path parameters

| Name | Type | Required | Description |
|------|------|----------|-------------|
| `domain` | string | Yes | The domain to remove. |

### Query parameters

None.

### Header parameters

None.

## Request body

None.

## Responses

| Status | Description | Schema |
|--------|-------------|--------|
| 204 | The domain was removed. | None |
| 400 | The request was invalid. | `Email2SMS error` |
| 401 | No valid authentication details were provided | None |
| 404 | The domain is not registered on your account. | `Email2SMS error` |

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
  "message": "Domain 'example.com' is not registered"
}
```

## Examples

### HTTP

```plain
DELETE /v1/email2sms/email_domains/example.com HTTP/1.1
Host: eu.app.api.sinch.com
Authorization: Basic dGhpc2lzYWtleTp0aGlzaXNhc2VjcmV0Zm9ybW1iYXNpY2F1dGhyZXN0YXBp
Accept: application/json
```

### cURL

```bash
API_KEY="YOUR_API_KEY"
API_SECRET="YOUR_API_SECRET"
API_HOST="https://eu.app.api.sinch.com"
DOMAIN="example.com"

# HMAC authentication is also supported instead of Basic
BASIC_AUTH=$(printf '%s' "${API_KEY}:${API_SECRET}" | base64 | tr -d '\n')
curl -sS -X DELETE "${API_HOST}/v1/email2sms/email_domains/${DOMAIN}" \
  -H "Authorization: Basic ${BASIC_AUTH}" \
  -H "Accept: application/json"
```

## Error handling

- **400 Bad Request**: The request was invalid.
- **401 Unauthorized**: Verify the authentication credentials on the request.
- **404 Not Found**: The domain is not registered on your account.

## Related endpoints

- [List email domains](list-email-domains.md)
- [Register an email domain](register-an-email-domain.md)
- [Remove all email domains](remove-all-email-domains.md)
- [Get an email domain](get-an-email-domain.md)

## Specification details

Removes one registered Email2SMS sender domain from your account.

[← Email2SMS](index.md)
