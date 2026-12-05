export type JobDocumentKind = 'invoice' | 'receipt';
export function jobDocumentFilename(kind: JobDocumentKind, id: string) {
  return `${kind}-${id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}.pdf`;
}
