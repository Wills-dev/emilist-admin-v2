import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleUpdateSubscriptionPlans } from '@/features/settings/server/updateSubscriptionPlansHandler';
export async function PATCH(request: NextRequest) {
  return handleUpdateSubscriptionPlans(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
