import 'server-only';
export class JsonRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'JsonRequestError';
  }
}

export async function readSameOriginJsonRequest(
  request: Request,
): Promise<unknown> {
  const origin = request.headers.get('origin');
  const target = new URL(request.url);
  // Next may normalize the internal URL host. Host reflects the browser origin;
  // unlike forwarding headers it cannot be supplied by browser JavaScript.
  target.host = request.headers.get('host') || target.host;
  if (
    origin !== target.origin ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  ) {
    throw new JsonRequestError('Request origin is not allowed.', 403);
  }
  const contentType = request.headers
    .get('content-type')
    ?.split(';')[0]
    ?.trim();
  if (contentType !== 'application/json') {
    throw new JsonRequestError('Send a JSON request.', 415);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new JsonRequestError('Missing request body.', 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 8192) {
      await reader.cancel();
      throw new JsonRequestError('Request body is too large.', 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    throw new JsonRequestError('Invalid JSON request.', 400);
  }
}
