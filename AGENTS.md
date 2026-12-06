<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep checkout eligibility in a browser-safe shared validation module used by the form and submission handler so required-field and agreement rules cannot diverge.
- Store the explicit checkout service-area selection on orders; shared eligibility validates it before storage operations or payment creation, while legacy orders may retain null.
- Classify preview hosts in the shared browser-safe preview-host module using the actual request URL inside gate handlers; production build flags cannot distinguish built previews from published sites, and admin authentication must remain independent.
- Mark orders paid only from a Montonio token whose HS256 signature, access key and amount are verified server-side; return page and webhook share fulfillment which issues the invoice before acquiring a short payment_email_claimed_at lease, records payment_email_sent_at only after provider acceptance, and uses recipient-specific provider idempotency keys so retries do not duplicate emails.
- Team authority lives only in protected team_roles and active team_members; profiles hold display data, never roles, to prevent privilege escalation.
- Team order reads use team_orders with server-side financial redaction; mutations use narrow change_team_order RPC and immutable database audit triggers to preserve authenticated actors and automated payment ownership.
- Share workflow guards in order-workflow; enforce reopening reasons in the locked change_team_order RPC and use previous-send-based provider idempotency keys to reject stale dialogs and concurrent duplicate report sends. Validate repeat-send reasons in form and handler; store them in the authenticated send audit note and derive send summaries from those notes to preserve actors without schema changes.
- Deactivate team membership instead of deleting accounts, retaining historical assignment and audit references; manage_team_member serializes last-super-admin protection.
- Team invitations and active-member password recovery use authenticated server functions with a verified super-admin check before loading the service client; shared Lithuanian validation protects both UI and handlers, and the public invitation page completes invite/recovery sessions before setting a password.
- Plan prices live in plan_prices (public read, super_admin update via RLS); submitOrder reads price from DB so the browser can never set the charged amount.
- Invoices are issued only by the service-role issue_invoice RPC (one per paid order, numbering serialized by locking the invoice_settings singleton) and snapshot seller/buyer details; shared pdf-lib rendering embeds branded fonts and logo in both worker and browser, while protected previews render the same downloadable PDF with client-only PDF.js to avoid design drift.
- Server invoice rendering uses embedded font bytes instead of fetching protected preview assets; PDF timestamps come from the invoice snapshot so retry attachments remain stable.
- Use bounded attachSessionBearer middleware instead of the generated unbounded getSession attacher so public route hydration cannot hang on auth storage locks; protected server handlers still require a verified bearer, and visitor-gate failures remain closed.
- Promo code eligibility lives in browser-safe src/lib/promo.ts; submitOrder recomputes the discount server-side and snapshots code, label and amounts on the order so editing or deleting codes never changes history or finance reports.
- Team email order links use the shared browser-safe admin-order-link helper; the admin and login routes carry only order_id and open details from authorized team_orders results, with a main-view fallback for missing IDs.
- Keep the team login form in a shared component and wrap its pending renderer inline so route code splitting cannot strip a component also referenced by a non-split option.
- Verify Montonio order/refund JWTs and reconcile refund rows through documented GET order details; serialize service-only event recording on the order row, retain immutable event identities and successful refund totals, and derive finance in integer cents without altering original invoices or promo snapshots.
- Use one explicit Montonio environment selector for checkout, reconciliation and the supervisor-only settings indicator, retaining sandbox by default; return only the environment through authenticated RPC, never keys; refund period totals use observed successful-refund dates because the documented API lacks settlement timestamps.
- Cast stored order prices to numeric inside payment and invoice RPCs to support legacy text prices; retain service-only execution and log database error fields without tokens for safe diagnosis.
- Abandoned checkout uploads in storage incoming/ are purged after 24h by a daily managed HTTP schedule calling /api/public/jobs/cleanup-incoming; uploads moved to order folders are never touched.
- Plan sale rules live in browser-safe src/lib/plan-sale.ts shared by cards, checkout, admin and submitOrder; the server recomputes sale and promo stacking so the browser never sets the charged amount.
- Keep Vercel CSP connection sources restricted to concrete deployed backend HTTPS/WSS origins; audit browser assets separately from server-only email/payment calls to avoid blocking authentication or granting unnecessary wildcard access.
- Credit notes are issued only by the service-role issue_credit_note RPC, one per successful order_refunds row, numbered under the invoice_settings lock with their own series; they snapshot amounts and the original invoice reference and render through the shared invoice PDF layout, never stored as files, so original invoices stay immutable.
- Post-payment content mounts its 15-second return timer only after verified payment; site_settings owns optional text while response_time remains separate to avoid stale manually entered deadlines.
