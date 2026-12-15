import 'server-only';
import type { NextRequest } from 'next/server';
import { handleSettingsMutation } from './settingsMutationHandler';
export function handleUpdateSubscriptionPlans(
  request: NextRequest,
  token?: string,
) {
  return handleSettingsMutation(request, token, 'subscriptions');
}
