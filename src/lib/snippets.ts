import { paymentWebhook } from '#lib/api.ts';
import { toJson } from '#lib/samples.ts';

/** Express handler that verifies and records a payment callback. Shown on Quickstart and Webhooks. */
export const webhookHandler = `app.post("/elixirpay/callback", (req, res) => {
  if (req.get("X-Secret-Key") !== process.env.ELIXIRPAY_WEBHOOK_SECRET) {
    return res.sendStatus(401);
  }
  const { clientOrderId, status } = req.body;
  markOrder(clientOrderId, status);
  res.sendStatus(200);
});`;

export const callbackSample = `X-Secret-Key: <your shared secret>
Content-Type: application/json

${toJson(paymentWebhook.sample)}`;

export const envMasked = `API_BASE_URL=<base URL issued by ElixirPay>
ELIXIRPAY_ORG_ID=ORG_2bh
ELIXIRPAY_CLIENT_KEY=ck_••••••••••••••••
ELIXIRPAY_CLIENT_SECRET=••••••••••••••••••••••••`;

/** What "Show" reveals and "Copy" copies: a template to fill in, never a real secret. */
export const envTemplate = `API_BASE_URL=<API origin issued by ElixirPay, without /api/v1>
ELIXIRPAY_ORG_ID=ORG_2bh
ELIXIRPAY_CLIENT_KEY=<your client key>
ELIXIRPAY_CLIENT_SECRET=<your client secret>`;

export const createOrderNode = `const res = await fetch(
  \`\${process.env.API_BASE_URL}/api/v1/payment/orders\`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Client-Key": process.env.ELIXIRPAY_CLIENT_KEY,
      "X-Client-Secret": process.env.ELIXIRPAY_CLIENT_SECRET
    },
    body: JSON.stringify({
      orgId: process.env.ELIXIRPAY_ORG_ID,
      amount: "2.00",
      clientOrderId: "MSFQGH8NJ5MIJU",
      customer: { name: "Rahul Sharma", /* … */ },
      merchantUrl: { successUrl, cancelUrl, failureUrl },
      description: "customer buying"
    })
  }
);
const order = await res.json();`;

export const redirectNode = `if (order.status === "CREATED") {
  return res.redirect(order.checkoutUrl);
}`;

export const authCurl = `curl -X POST "$API_BASE_URL/api/v1/payment/orders" \\
  -H "Content-Type: application/json" \\
  -H "X-Client-Key: $ELIXIRPAY_CLIENT_KEY" \\
  -H "X-Client-Secret: $ELIXIRPAY_CLIENT_SECRET" \\
  -d @order.json`;

/** Server-side only: exchange client credentials for an embed session token. */
export const embedSessionCurl = `curl -X POST "$API_BASE_URL/api/v1/embed/sessions" \\
  -H "Content-Type: application/json" \\
  -H "X-Client-Key: $ELIXIRPAY_CLIENT_KEY" \\
  -H "X-Client-Secret: $ELIXIRPAY_CLIENT_SECRET" \\
  -d '{"scopes":["vendors:write"]}'`;

export const embedSessionNode = `const res = await fetch(
  \`\${process.env.API_BASE_URL}/api/v1/embed/sessions\`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Client-Key": process.env.ELIXIRPAY_CLIENT_KEY,
      "X-Client-Secret": process.env.ELIXIRPAY_CLIENT_SECRET
    },
    body: JSON.stringify({ scopes: ["vendors:write"] })
  }
);
const body = await res.json();
const session = Array.isArray(body.data) ? body.data[0] : body.data;
// session.sessionToken, session.expiresAt`;

export const embedIframeHtml = `<iframe
  title="ElixirPay vendor create"
  src="https://<embed-host>/<merchantKey>/vendors/new#token=<sessionToken>"
  width="100%"
  height="640"
  style="border: 0"
></iframe>`;

export const embedHostListener = `const MESSAGE_SOURCE = "elixirpay-vendor-management";
const PROTOCOL_VERSION = 1;
const EMBED_ORIGIN = "https://<embed-host>";

window.addEventListener("message", async (event) => {
  if (event.origin !== EMBED_ORIGIN) return;
  const data = event.data;
  if (!data || data.source !== MESSAGE_SOURCE || data.version !== PROTOCOL_VERSION) return;

  if (data.type === "session-request") {
    const sessionToken = await createEmbedSessionOnYourServer();
    event.source.postMessage(
      {
        source: MESSAGE_SOURCE,
        version: PROTOCOL_VERSION,
        type: "launch-token",
        launchToken: sessionToken
      },
      event.origin
    );
  }

  if (data.type === "vendor-created") {
    // data.vendorId
  }
});`;

export const embedCreateVendorCurl = `curl -X POST "$API_BASE_URL/api/v1/merchant/embed/vendors" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $EMBED_SESSION_TOKEN" \\
  -H "X-Gateway-Token: $EMBED_SESSION_TOKEN" \\
  -H "Idempotency-Key: $(uuidgen)" \\
  -d @vendor.json`;
