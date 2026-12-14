// Render descriptions as React text, never as executable backend HTML.
export function descriptionParagraphs(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  const entities: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
  };
  return value
    .replace(
      /<(script|style|iframe|object)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,
      '',
    )
    .replace(/<\/?(?:p|div|br|li|h[1-6])\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(
      /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,
      (entity, key: string) => {
        if (!key.startsWith('#')) return entities[key.toLowerCase()] ?? entity;
        const code =
          key.slice(0, 2).toLowerCase() === '#x'
            ? Number.parseInt(key.slice(2), 16)
            : Number.parseInt(key.slice(1), 10);
        return code > 0 &&
          code <= 0x10ffff &&
          !(code >= 0xd800 && code <= 0xdfff)
          ? String.fromCodePoint(code)
          : '';
      },
    )
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}
