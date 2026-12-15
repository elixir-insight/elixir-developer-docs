# Release notes — elixir-developer-docs

**Branch:** `dev` → `main`  
**Type:** First public docs site release  
**Date:** 2026-12-15

## Summary

Promote the ElixirPay Developer Docs site from `dev` to `main`. `main` previously held only the initial commit; this release ships the full documentation site, API playground, Amplify deployment, and the embedded vendor management guide.

## Highlights

- Launch the **ElixirPay Developer Docs** site (SvelteKit): overview, quickstart, authentication, and payment API reference.
- Add an **API playground** for try-it flows (create order, UPI intent) with multi-language samples.
- Add **Embedded vendor management** documentation (#5): session create, iframe launch, renewal, and create-only vendor APIs.
- Ship **AWS Amplify** deploy + CI, runtime env injection, and clearer `API_BASE_URL` path documentation.

## What's included

### Getting started

- Overview of the payment flow
- Quickstart (keys → create order → checkout → webhook)
- Authentication with `X-Client-Key` / `X-Client-Secret` (server-only)

### API reference

- Create order
- UPI intent & QR
- Payment webhooks

### Embed

- Vendor management guide at `/embed/vendor-management`
  - `POST /api/v1/embed/sessions` (scopes-only body; org from client credentials)
  - Iframe launch with `/{merchantKey}/vendors/new#token=<sessionToken>`
  - Host `postMessage` renewal (`session-request` / `launch-token`)
  - `POST /api/v1/merchant/embed/vendors` (create-only embed surface)
- Linked from Overview and Authentication

### Platform

- Amplify build (`amplify.yml`) and GitHub CI
- Husky pre-commit / pre-push hooks
- Sandbox / API base URL env naming clarified for integrators

## Notes for integrators

- Docs-only release: no API contract breakages.
- Embed session create uses **scopes only** (`vendors:write`); do not send `orgId` in the body.
- Prefer iframe URL **fragment** `#token=` over a query string.
- Renew sessions from the merchant host via `postMessage`; keep `X-Client-Secret` server-side.

## Deploy checklist

1. Merge `dev` → `main`.
2. Confirm Amplify env vars (`API_BASE_URL` and related sandbox config).
3. Smoke-check:
   - `/`
   - `/quickstart`
   - `/authentication`
   - `/embed/vendor-management`
   - `/api/create-order`
   - `/api/upi-intent`
   - `/api/webhooks`
