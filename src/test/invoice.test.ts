import { describe, expect, it } from 'vitest';
import { formatInvoiceNumber, invoiceTotals, invoicesCsv } from '@/lib/invoice-pdf';

describe('invoices', () => {
  it('pads numbers to 4 digits with series prefix', () => {
    expect(formatInvoiceNumber('PAD', 1)).toBe('PAD0001');
    expect(formatInvoiceNumber('PAD', 12345)).toBe('PAD12345');
  });
  it('non-VAT payer: 0 VAT', () => expect(invoiceTotals(99, false)).toEqual({ total: 99, vat: 0, net: 99 }));
  it('VAT payer: back-calculates 21%', () => expect(invoiceTotals(121, true)).toEqual({ total: 121, vat: 21, net: 100 }));
  it('CSV includes net and VAT columns', () => {
    const csv = invoicesCsv([{ issue_date: '2026-10-01T10:00:00Z', invoice_number: 'PAD0001', buyer_details: { name: 'Jonas' }, total_amount: 121, amount_without_vat: 100, vat_amount: 21 } as never]);
    expect(csv).toContain('"PAD0001"');
    expect(csv).toContain('121,00;100,00;21,00');
  });
  it('CSV lists credit notes as negative rows referencing the original invoice', () => {
    const csv = invoicesCsv([], [{ issue_date: '2026-11-05T10:00:00Z', credit_note_number: 'KR0001', buyer_details: { name: 'Jonas' }, seller_details: { original_invoice_number: 'PAD0001' }, total_amount: 25, amount_without_vat: 25, vat_amount: 0 } as never]);
    expect(csv).toContain('"KR0001"');
    expect(csv).toContain('-25,00;-25,00;0,00;"Kreditinė sąskaita";"PAD0001"');
  });
});

describe('credit notes', () => {
  it('renders a credit note PDF from the shared invoice layout', async () => {
    const { renderCreditNotePdf, loadInvoiceFonts } = await import('@/lib/invoice-pdf');
    const bytes = await renderCreditNotePdf({ credit_note_number: 'KR0001', issue_date: '2026-12-02T10:00:00Z', line_item: 'Dalinis lėšų grąžinimas', reason: 'Kliento prašymu',
      original_total: 99, total_amount: 25, remaining_total: 74, vat_rate: 0, vat_amount: 0, amount_without_vat: 25, buyer_details: { name: 'Jonas' },
      seller_details: { company_name: 'UAB', original_invoice_number: 'PAD0045', original_invoice_date: '2026-11-10T10:00:00Z' } } as never, await loadInvoiceFonts());
    expect(new TextDecoder().decode(bytes.subarray(0, 5))).toBe('%PDF-');
  });
});
