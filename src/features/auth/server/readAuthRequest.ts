import 'server-only';
import {
  readSameOriginJsonRequest,
  JsonRequestError,
} from '@/lib/api/readSameOriginJsonRequest';
import { AuthServerError } from './authServerError';
export async function readAuthRequest(request: Request): Promise<unknown> {
  try {
    return await readSameOriginJsonRequest(request);
  } catch (error) {
    if (error instanceof JsonRequestError)
      throw new AuthServerError(
        error.message,
        error.status,
        error.status === 403 ? 'forbidden' : 'request',
      );
    throw error;
  }
}
