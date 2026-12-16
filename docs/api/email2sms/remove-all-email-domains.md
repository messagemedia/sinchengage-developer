# Remove all email domains

**Warning:** this removes **every** sender domain registered on your account. If you mean to remove one domain, use `DELETE /v1/email2sms/email_domains/{domain}` and make sure the domain value is set. A request with no domain in the path removes all domains. Take care when building the URL from a variable that might be empty. This can't be undone; register the domains again to restore them.

| | |
|---|---|
| **Service** | [Email2SMS](index.md) |
| **Method** | `DELETE` |
| **URL** | `https://eu.app.api.sinch.com/v1/email2sms/email_domains` |
| **Operation ID** | `DeleteAllEmailDomains` |
| **Authentication** | Basic Auth, HMAC Auth |
| **Success** | `204` — All domains were removed. |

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

None.

## Responses

| Status | Description | Schema |
|--------|-------------|--------|
| 204 | All domains were removed. | None |
| 401 | No valid authentication details were provided | None |

## Examples

### HTTP

```plain
DELETE /v1/email2sms/email_domains HTTP/1.1
Host: eu.app.api.sinch.com
Authorization: Basic dGhpc2lzYWtleTp0aGlzaXNhc2VjcmV0Zm9ybW1iYXNpY2F1dGhyZXN0YXBp
Accept: application/json
```

### cURL

```bash
API_KEY="YOUR_API_KEY"
API_SECRET="YOUR_API_SECRET"
API_HOST="https://eu.app.api.sinch.com"

# HMAC authentication is also supported instead of Basic
BASIC_AUTH=$(printf '%s' "${API_KEY}:${API_SECRET}" | base64 | tr -d '\n')
curl -sS -X DELETE "${API_HOST}/v1/email2sms/email_domains" \
  -H "Authorization: Basic ${BASIC_AUTH}" \
  -H "Accept: application/json"
```

## Error handling

- **401 Unauthorized**: Verify the authentication credentials on the request.

## Related endpoints

- [List email domains](list-email-domains.md)
- [Register an email domain](register-an-email-domain.md)
- [Get an email domain](get-an-email-domain.md)
- [Remove an email domain](remove-an-email-domain.md)

## Specification details

**Warning:** this removes **every** sender domain registered on your account. If you mean to remove one domain, use `DELETE /v1/email2sms/email_domains/{domain}` and make sure the domain value is set. A request with no domain in the path removes all domains. Take care when building the URL from a variable that might be empty. This can't be undone; register the domains again to restore them.

[← Email2SMS](index.md)
