import 'server-only';
import type { NextRequest } from 'next/server';
import { handleGetMaterialCollection } from './getMaterialCollectionHandler';
export function handleGetMaterialOrders(request: NextRequest, token?: string) {
  return handleGetMaterialCollection(request, token, 'orders');
}
