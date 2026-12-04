import type { Invoice } from '@/lib/invoice-pdf';

type OrderEmailData = {
  orderNumber: string;
  isCompany: boolean;
  fullName: string;
  email: string;
  phone: string;
  planName: string;
  price: number;
  projectGoal: string;
  comment: string;
  company: { company_name: string; company_code: string; company_address: string | null; vat_code: string } | null;
  fileLinks: { name: string; url: string }[];
  invoice: Invoice;
};

import { adminOrderUrl } from './admin-order-link';

const TEAM_EMAIL = "info@padeliok.lt";
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

const row = (k: string, v: string) =>
  `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#111">${v}</td></tr>`;

const wrap = (inner: string) =>
  `<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#111;font-size:15px;line-height:1.5">${inner}</div>`;

function teamHtml(d: OrderEmailData) {
  const rows = [
    row("Užsakymas", `#${esc(d.orderNumber)}`),
    row("Kliento tipas", d.isCompany ? "Juridinis asmuo" : "Fizinis asmuo"),
    ...(d.company
      ? [
          row("Įmonė", esc(d.company.company_name)),
          row("Įmonės kodas", esc(d.company.company_code)),
          row("Adresas", esc(d.company.company_address ?? "—")),
          row("PVM kodas", esc(d.company.vat_code)),
          row("Kontaktinis asmuo", esc(d.fullName || "—")),
        ]
      : [row("Vardas ir pavardė", esc(d.fullName))]),
    row("Telefonas", `<a href="tel:${esc(d.phone)}">${esc(d.phone)}</a>`),
    row("El. paštas", `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`),
    row("Planas", `${esc(d.planName)} – ${d.price} €`),
    row("Planuoja", esc(d.projectGoal)),
    row("Aprašymas", esc(d.comment).replace(/\n/g, "<br>")),
    row(
      "Dokumentai",
      d.fileLinks.length ? `<a href="${esc(adminOrderUrl(d.invoice?.order_id, process.env["PUBLIC_SITE_URL"]))}">Atidaryti užsakymo dokumentus</a>` : "—",
    ),
  ].join("");
  return wrap(
    `<h2 style="margin:0 0 16px">Naujas užsakymas #${esc(d.orderNumber)}</h2><table style="border-collapse:collapse">${rows}</table><p style="color:#888;font-size:12px;margin-top:16px">Dokumentai pasiekiami administravimo skydelyje.</p>`,
  );
}

async function responseTime() {
  try {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data } = await supabaseAdmin.from('site_settings').select('response_time').maybeSingle();
    return data?.response_time?.trim() || '72–96 val.';
  } catch { return '72–96 val.'; }
}

function clientHtml(d: OrderEmailData, responseTime: string) {
  const name = d.company?.company_name || d.fullName.split(/\s+/)[0] || "";
  return wrap(`
    <p>Sveiki${name ? `, ${esc(name)}` : ""},</p>
    <p>Dėkojame! Jūsų užsakymą gavome ir jis sėkmingai užregistruotas.</p>
    <div style="margin:20px 0;padding:16px;border:1px solid #e5e5e5;border-radius:8px;text-align:center">
      <div style="color:#666;font-size:13px">Užsakymo numeris</div>
      <div style="font-size:26px;font-weight:bold;letter-spacing:1px">#${esc(d.orderNumber)}</div>
    </div>
    <table style="border-collapse:collapse">
      ${row("Planas", esc(d.planName))}
      ${row("Kaina", `${d.price} €`)}
      ${row("Planuojate", esc(d.projectGoal))}
    </table>
    <h3 style="margin:24px 0 8px">Kas toliau?</h3>
    <p>Mūsų ekspertai įvertins jūsų sklypą ir susisieks su jumis per ${esc(responseTime)}.</p>
    <p>Skubiais klausimais rašykite <a href="mailto:${TEAM_EMAIL}">${TEAM_EMAIL}</a> – nurodykite užsakymo numerį.</p>
    <p style="color:#888;font-size:12px;margin-top:24px;border-top:1px solid #e5e5e5;padding-top:12px">Šis laiškas yra sugeneruotas automatiškai, todėl atsakymai į jį nėra stebimi. Jei turite klausimų ar norite patikslinti užsakymą, prašome kreiptis svetainėje nurodytais kontaktais.</p>
    <p>Pagarbiai,<br>padeliok.lt komanda</p>`);
}

async function send(apiKey: string, from: string, idempotencyKey: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({ from, ...payload }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Resend failed [${res.status}]: ${body}`);
    throw new Error(`Nepavyko išsiųsti patvirtinimo laiško (${res.status}).`);
  }
}

/** Throws on failure so the payment handler can release its delivery lease and retry. */
export async function sendOrderEmails(d: OrderEmailData) {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    throw new Error('Laiškų siuntimas nesukonfigūruotas.');
  }
  const from = process.env["RESEND_FROM"] || "Padeliok <uzsakymai@padeliok.lt>";
  const { renderInvoicePdf, toBase64 } = await import('@/lib/invoice-pdf');
  const { invoiceServerFonts } = await import('@/lib/invoice-fonts.server');
  const attachment = { filename: `${d.invoice.invoice_number}.pdf`, content: toBase64(await renderInvoicePdf(d.invoice, invoiceServerFonts())) };
  console.info('payment.pdf_ready', { orderId: d.invoice.order_id, invoiceId: d.invoice.id });
  // Stable message bodies and separate keys allow partial-send retries without duplicates.
  await send(apiKey, from, `paid-client-${d.invoice.id}`, {
    to: [d.email], reply_to: TEAM_EMAIL,
    subject: `Jūsų užsakymas #${d.orderNumber} priimtas | padeliok.lt`,
    html: clientHtml(d, await responseTime()), attachments: [attachment],
  });
  console.info('payment.confirmation_dispatched', { orderId: d.invoice.order_id, invoiceId: d.invoice.id, pdfAttached: true });
  await send(apiKey, from, `paid-team-${d.invoice.id}`, {
        to: [TEAM_EMAIL],
        reply_to: d.email,
        subject: `Naujas užsakymas #${d.orderNumber} - ${d.planName}`,
        html: teamHtml(d),
      });
  console.info('payment.team_notification_dispatched', { orderId: d.invoice.order_id, invoiceId: d.invoice.id });
}

/** Sends the credit note PDF to the client; idempotency key is per credit note and recipient. */
export async function sendCreditNoteEmail(
  cn: import('@/lib/invoice-pdf').CreditNote,
  order: { order_number: string; email: string; full_name: string | null; company_name: string | null },
) {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) throw new Error('Laiškų siuntimas nesukonfigūruotas.');
  const from = process.env["RESEND_FROM"] || "Padeliok <uzsakymai@padeliok.lt>";
  const { renderCreditNotePdf, toBase64, eur } = await import('@/lib/invoice-pdf');
  const { invoiceServerFonts } = await import('@/lib/invoice-fonts.server');
  const content = toBase64(await renderCreditNotePdf(cn, invoiceServerFonts()));
  const name = order.company_name || (order.full_name ?? '').split(/\s+/)[0] || '';
  const html = wrap(`
    <p>Sveiki${name ? `, ${esc(name)}` : ""},</p>
    <p>Informuojame, kad užsakymui <b>#${esc(order.order_number)}</b> grąžinta <b>${esc(eur(Number(cn.total_amount)))}</b>.</p>
    <p>Prisegame kreditinę sąskaitą faktūrą <b>${esc(cn.credit_note_number)}</b>. Lėšos grąžinamos į tą pačią sąskaitą ar kortelę, iš kurios buvo apmokėta.</p>
    <p>Klausimais rašykite <a href="mailto:${TEAM_EMAIL}">${TEAM_EMAIL}</a> – nurodykite užsakymo numerį.</p>
    <p style="color:#888;font-size:12px;margin-top:24px;border-top:1px solid #e5e5e5;padding-top:12px">Šis laiškas sugeneruotas automatiškai.</p>
    <p>Pagarbiai,<br>padeliok.lt komanda</p>`);
  await send(apiKey, from, `credit-note-${cn.id}-${order.email.toLowerCase()}`, {
    to: [order.email], reply_to: TEAM_EMAIL,
    subject: `Kreditinė sąskaita ${cn.credit_note_number} užsakymui #${order.order_number} | padeliok.lt`,
    html, attachments: [{ filename: `${cn.credit_note_number}.pdf`, content }],
  });
}
