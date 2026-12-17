# Payments.lk setup for HotellBos

Web guests pay the complete server-calculated amount at hosted checkout. The hotel receives no card numbers. Front desk and historical reservations keep their separate payment records.

## Configure a sandbox

1. Apply at https://payments.lk/apply and submit the merchant application. In Developers, create a test secret key. Confirm that the configured hotel currency is enabled. USD needs separate merchant activation. Never relabel an amount in another currency.
2. Use an isolated test database and a public HTTPS test site. In the Payments.lk dashboard register the HTTPS URL ending in /api/v1/payments/webhook. Subscribe to payment.succeeded, payment.failed, checkout.expired and refund.succeeded. Copy the signing secret into the server environment.
3. Set these variables in the ignored development environment or hosting secret manager. Do not commit keys. Keep the existing database and email settings.

    NEXT_PUBLIC_APP_URL=https://your-test-domain.example
    PAYMENTS_LK_MODE=test
    PAYMENTS_LK_SECRET_KEY=sk_test_replace_me
    PAYMENTS_LK_WEBHOOK_SECRET=replace_me

4. Restart the app. Run npm run test:payments, npm run build and npm run test:production. These are offline fixtures and route checks, not a gateway certification.
5. Sign in as a guest, choose available dates and pay with a sandbox card. Check that only one booking and payment appear, with the same currency and amount. Verify the voucher arrives. Test cancel, resume under My bookings, expiry and duplicate webhook delivery. Test a refund in the sandbox dashboard.
6. After approval use separate live keys, webhook signing secret, production database and HTTPS site, set PAYMENTS_LK_MODE=live and rebuild. Never use sandbox credentials on the live inventory. Check delivery logs and resolve any failed webhook events before taking more payments.

## Operations

A pending booking holds inventory while checkout is open. Abandoning the browser does not cancel a payment. Expiry is handled by webhook, with additional verification on quote and booking requests. Check the Payments.lk dashboard before releasing any disputed hold. Refunds must be initiated by authorized hotel staff in that dashboard. Cancelling a reservation does not itself transfer money. Full refunds sync to REFUNDED. Partial refunds are recorded for review. Investigate failed voucher emails in server logs and resend manually if needed.

API and signing reference https://payments.lk/developers
