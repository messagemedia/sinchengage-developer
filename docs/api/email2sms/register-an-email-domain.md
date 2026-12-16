# Register an email domain

Registers an Email2SMS sender domain on your account.

| | |
|---|---|
| **Service** | [Email2SMS](index.md) |
| **Method** | `POST` |
| **URL** | `https://eu.app.api.sinch.com/v1/email2sms/email_domains` |
| **Operation ID** | `CreateEmailDomain` |
| **Authentication** | Basic Auth, HMAC Auth |
| **Success** | `201` — The domain was registered. |
| **Required body** | `domain` |

## Authentication

- **Basic Auth**: HTTP Basic authentication using your API key as the username and API secret as the password. See the Basic Authentication guide tag.
- **HMAC Auth**: HMAC request signing. Place the full `hmac username=...` credential in the Authorization header. See the HMAC Authentication guide tag.

## Parameters

### Path parameters

None.

### Query parameters

None.

### Header parameters

None.

## Request body

- **Content-Type:** `application/json`
- **Required:** true

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `domain` | string | Yes | The domain to register: at least two dot-separated labels made of letters, digits and hyphens. |

### Example request body

```json
{
  "domain": "example.com"
}
```

## Responses

| Status | Description | Schema |
|--------|-------------|--------|
| 201 | The domain was registered. | `Email domain` |
| 400 | The request was invalid. | `Email2SMS error` |
| 401 | No valid authentication details were provided | None |
| 409 | The domain already exists and can't be created. | `Email2SMS error` |

### 201 response schema

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `domain` | string | No | The registered domain, in the case it was registered with. |
| `created` | string (date-time) | No | When the domain was registered. |

### Example 201 response

```json
{
  "domain": "example.com",
  "created": "2026-01-15T03:21:09Z"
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

### 409 response schema

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `message` | string | Yes | What went wrong. |
| `details` | array of strings | No | Further detail on what was invalid. Not always present. |

### Example 409 response

```json
{
  "message": "Domain 'example.com' already exists"
}
```

## Examples

### HTTP

```plain
POST /v1/email2sms/email_domains HTTP/1.1
Host: eu.app.api.sinch.com
Authorization: Basic dGhpc2lzYWtleTp0aGlzaXNhc2VjcmV0Zm9ybW1iYXNpY2F1dGhyZXN0YXBp
Accept: application/json
Content-Type: application/json

{
  "domain": "example.com"
}
```

### cURL

```bash
API_KEY="YOUR_API_KEY"
API_SECRET="YOUR_API_SECRET"
API_HOST="https://eu.app.api.sinch.com"

BODY=$(cat <<'EOF'
{
  "domain": "example.com"
}
EOF
)

# HMAC authentication is also supported instead of Basic
BASIC_AUTH=$(printf '%s' "${API_KEY}:${API_SECRET}" | base64 | tr -d '\n')
curl -sS -X POST "${API_HOST}/v1/email2sms/email_domains" \
  -H "Authorization: Basic ${BASIC_AUTH}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "${BODY}"
```

## Error handling

- **400 Bad Request**: The request was invalid.
- **401 Unauthorized**: Verify the authentication credentials on the request.
- **409 Conflict**: The domain already exists and can't be created.

## Related endpoints

- [List email domains](list-email-domains.md)
- [Remove all email domains](remove-all-email-domains.md)
- [Get an email domain](get-an-email-domain.md)
- [Remove an email domain](remove-an-email-domain.md)

## Specification details

Registers an Email2SMS sender domain on your account.

[← Email2SMS](index.md)
