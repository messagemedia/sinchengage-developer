# Delivery Reports

If a callback URL is specified in the submit message request, then changes to the message status, replies received in response to the message or delivery reports received for the message will be pushed via a HTTP POST request. An alternative to delivery reports via a callback URL is custom webhooks using the [Webhooks Management](../webhooks-management/index.md) API.

Polling via the endpoints below is an alternative to push. Prefer webhooks when possible. Delivery reports may carry an additional charge; contact your Account Manager or [contact support](https://support.app.sinch.com/hc/en-us/articles/10765297401999-Contact-support). Entity retention is 45 days.

## Base URLs

| Environment | URL |
|-------------|-----|
| EU instance | `https://eu.app.api.sinch.com` |
| APAC instance | `https://au.app.api.sinch.com` |
| US instance | `https://us.app.api.sinch.com` |

## Choose an endpoint

| Goal | Endpoint |
|------|----------|
| Fetch up to 100 unconfirmed delivery reports | [Check delivery reports](check-delivery-reports.md) |
| Mark processed report IDs so they stop returning (up to 100 per call) | [Confirm delivery reports as received](confirm-delivery-reports-as-received.md) |

Recommended poll pattern: check → process → confirm. Repeat until empty.

## Endpoints

| Endpoint | Method | Path | Description |
|----------|--------|------|-------------|
| [Check delivery reports](check-delivery-reports.md) | `GET` | `/v1/delivery_reports` | Check delivery reports |
| [Confirm delivery reports as received](confirm-delivery-reports-as-received.md) | `POST` | `/v1/delivery_reports/confirmed` | Confirm delivery reports as received |

## Specification details

If a callback URL is specified in the submit message request, then changes to the message status, replies received in response to the message or delivery reports received for the message will be pushed via a HTTP POST request. An alternative to delivery reports via a callback URL is custom webhooks using the webhooks management API.

All notifications are JSON encoded and the request expects to receive a response in the HTTP 200 range. If a valid response isn't received the request will be retried in an exponentially backing off fashion.

Delivery Reports may carry an additional charge. For pricing, please contact your Account Manager or [contact support](https://support.app.sinch.com/hc/en-us/articles/10765297401999-Contact-support).

To include billing units in your delivery receipts via Webhooks, ensure that the switch "Enable billing units in Delivery Reports and Callbacks" is enabled in the API settings of your account.

For delivery reports or changes in the status of a message, the POST request to the specified URL will be as follows:

_Note, multiple delivery report notifications will be received for a single message._

```json
{
  "callback_url":"http://mockbin.org/bin/ac52ebd4-eca1-4c86-bf38-4dce79633906",
  "delivery_report_id":"693e87f2-a553-4281-9ffe-ddf04cbc4bf3",
  "source_number":"+61491570156",
  "date_received":"2016-11-03T11:49:02.807Z",
  "status":"delivered",
  "delay":0,
  "billing_units":1,
  "submitted_date":"2016-11-03T11:49:01.551Z",
  "original_text":"Hello world!",
  "message_id":"389dc1a8-62a4-4110-ba61-af94806c006f",
  "vendor_account_id":{
    "vendor_id":"SinchEU",
    "account_id":"MyAccount"
  },
  "error_code":"220",
  "metadata":{
    "key":"value"
  }
}
```

That example is an SMS delivery report. For a message delivered as RCS, `original_text` is omitted.

For an RCS message sent with `POST /v1/messages` (`format` set to `RCS`, or RCS inferred from `rich_content` or `suggestions`), the webhook posted to that message's callback URL includes the `content`, `suggestions`, and `rich_content` from that send. Only a field that was on the message is present.

```json
{
  "callback_url":"https://my.callback.url.com",
  "delivery_report_id":"693e87f2-a553-4281-9ffe-ddf04cbc4bf3",
  "source_number":"+61491570156",
  "date_received":"2016-11-03T11:49:02.807Z",
  "status":"delivered",
  "delay":0,
  "submitted_date":"2016-11-03T11:49:01.551Z",
  "content":"Hello world!",
  "suggestions":[
    {
      "type":"reply",
      "text":"Yes",
      "postback_data":"yes"
    }
  ],
  "message_id":"389dc1a8-62a4-4110-ba61-af94806c006f",
  "vendor_account_id":{
    "vendor_id":"SinchEU",
    "account_id":"MyAccount"
  },
  "error_code":"220",
  "metadata":{
    "key":"value"
  }
}
```

RCS text uses `content`. RCS text with tappable suggestions uses `content` and `suggestions`. A card, carousel, media file, or location pin uses `rich_content` and does not also include `content`. See [Send messages](../messages/send-messages.md).

If that RCS message is delivered as SMS, the webhook stays an SMS delivery report, so `original_text` is included. The original RCS fields may also be included. Do not rely on them being present on an SMS delivery. `fallback_message` is not a field on the webhook.

These fields are part of the callback URL webhook. `GET /v1/delivery_reports` does not return them. An account webhook uses the template you configure and does not include them until that template references `$rcsContent`, `$rcsSuggestions`, or `$rcsRichContent`. See [Create webhook](../webhooks-management/create-webhook.md).

### Notification fields

Each notification identifies the report and the message it belongs to. `delivery_report_id` is unique to the delivery report, `message_id` is the ID of the original message, and `callback_url` is the URL you specified when you submitted it. `source_number` is the destination address of the original message. `vendor_account_id` is the account used to submit the message, and its vendor is always `SinchEU`.

`status` is the status of the message as indicated by this delivery report, and `error_code` gives more detail about that status. See [Delivery report statuses](#delivery-report-statuses) and [Delivery report error codes](#delivery-report-error-codes).

Both timestamps are in UTC. `date_received` is when the notification was generated. `submitted_date` is when the status of the message changed. For a delivered message, this may be when the handset received it.

`original_text` is the text of the original message, and is omitted when the message is delivered as RCS. For RCS messages sent with a callback URL, `content` is the message text and `suggestions` holds the top-level suggestions. `rich_content` holds the `media`, `card`, `carousel` or `location` from the send, including any suggestions on a card or carousel. Each is present only when the original message included it.

`billing_units` is the number of billing units charged for the message. `delay` is deprecated and no longer in use.

### Delivery report statuses

The `status` field can be one of the following values:

| Status | Description |
|---|---|
| `enroute` | Message has been received by the gateway and is being processed (or waiting to be processed). |
| `submitted` | Message has been submitted to a provider/carrier for delivery. |
| `delivered` | Message delivery has been confirmed by the provider, including to the handset (where possible). |
| `read` | RCS only. The handset sent a read receipt, after `delivered`. |
| `expired` | The message has expired. |
| `rejected` | The message will not be delivered - permanent failure. Reasons may include usage limit exceeded, insufficient credit, number blocked, or content filtered. |
| `failed` | The message has failed. Reasons may include no active routes to destination or undeliverable by downstream provider. |

### Delivery report error codes

The `error_code` field is a status code that provides additional information about the message status:

| Code | Description |
|---|---|
| `101` | Message being processed by the gateway. |
| `102` | Message is being rerouted to a different provider after failing via the first provider. |
| `151` | Message held for screening. |
| `200` | Message submitted to downstream provider for delivery. |
| `210` | Message accepted by downstream provider. |
| `211` | Message is enroute for delivery by provider. |
| `212` | Message submitted. Delivery pending. |
| `213` | Message scheduled for delivery by downstream provider. |
| `220` | Message delivered. |
| `221` | Message delivered to the handset. |
| `301` | Usage threshold reached. Message discarded. |
| `302` | Destination address blocked. Message discarded. |
| `303` | Source address blocked. Message discarded. |
| `304` | Message dropped. Contact support. |
| `305` | Message discarded due to duplicate detection. |
| `320` | Message validity period has expired (prior to submission). |
| `330` | Gateway failure. |
| `331` | Message discarded. |
| `332` | No available route to destination. |
| `333` | Source address unsupported for this destination. |
| `400` | Message failed; undeliverable. |
| `401` | Message validity period has expired (before delivery). |
| `402` | Message rejected by downstream provider. |
| `403` | Message skipped by downstream provider. |
| `405` | Message cancelled or deleted by provider. |
| `410` | Invalid source address. |
| `411` | Invalid destination address. |
| `412` | Destination address blocked. |
| `413` | SMS service unavailable on destination. |
| `414` | Destination unreachable. |

[← All services](../index.md)
