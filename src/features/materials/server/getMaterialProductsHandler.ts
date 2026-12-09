import 'server-only';
import type { NextRequest } from 'next/server';
import { handleGetMaterialCollection } from './getMaterialCollectionHandler';
export function handleGetMaterialProducts(
  request: NextRequest,
  token?: string,
  productId?: string,
) {
  return handleGetMaterialCollection(request, token, 'products', productId);
}
