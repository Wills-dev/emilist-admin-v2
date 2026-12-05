export function invoiceDownloadFilename(invoiceId: string) {
  return `invoice-${invoiceId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}.pdf`;
}
