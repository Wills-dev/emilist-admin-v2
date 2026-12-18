import type { NextRequest } from 'next/server';
import { handlePasswordReset } from '@/features/auth/server/passwordResetHandler';
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ action: string }> },
) {
  return handlePasswordReset(request, (await context.params).action);
}
