# Register an email address

Registers an Email2SMS sender email address on your account.

| | |
|---|---|
| **Service** | [Email2SMS](index.md) |
| **Method** | `POST` |
| **URL** | `https://eu.app.api.sinch.com/v1/email2sms/email_addresses` |
| **Operation ID** | `CreateEmailAddress` |
| **Authentication** | Basic Auth, HMAC Auth |
| **Success** | `201` — The email address was registered. |
| **Required body** | `address` |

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
| `address` | string | Yes | The email address to register. Must be a valid email address. |

### Example request body

```json
{
  "address": "alerts@example.com"
}
```

## Responses

| Status | Description | Schema |
|--------|-------------|--------|
| 201 | The email address was registered. | `Email address` |
| 400 | The request was invalid. | `Email2SMS error` |
| 401 | No valid authentication details were provided | None |
| 409 | The address already exists and can't be created. | `Email2SMS error` |

### 201 response schema

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `address` | string | No | The registered email address, in the case it was registered with. |
| `created` | string (date-time) | No | When the address was registered. |

### Example 201 response

```json
{
  "address": "alerts@example.com",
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
  "message": "Address 'alerts@example.com' already exists"
}
```

## Examples

### HTTP

```plain
POST /v1/email2sms/email_addresses HTTP/1.1
Host: eu.app.api.sinch.com
Authorization: Basic dGhpc2lzYWtleTp0aGlzaXNhc2VjcmV0Zm9ybW1iYXNpY2F1dGhyZXN0YXBp
Accept: application/json
Content-Type: application/json

{
  "address": "alerts@example.com"
}
```

### cURL

```bash
API_KEY="YOUR_API_KEY"
API_SECRET="YOUR_API_SECRET"
API_HOST="https://eu.app.api.sinch.com"

BODY=$(cat <<'EOF'
{
  "address": "alerts@example.com"
}
EOF
)

# HMAC authentication is also supported instead of Basic
BASIC_AUTH=$(printf '%s' "${API_KEY}:${API_SECRET}" | base64 | tr -d '\n')
curl -sS -X POST "${API_HOST}/v1/email2sms/email_addresses" \
  -H "Authorization: Basic ${BASIC_AUTH}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "${BODY}"
```

## Error handling

- **400 Bad Request**: The request was invalid.
- **401 Unauthorized**: Verify the authentication credentials on the request.
- **409 Conflict**: The address already exists and can't be created.

## Related endpoints

- [List email addresses](list-email-addresses.md)
- [Get an email address](get-an-email-address.md)
- [Remove an email address](remove-an-email-address.md)

## Specification details

Registers an Email2SMS sender email address on your account.

[← Email2SMS](index.md)
