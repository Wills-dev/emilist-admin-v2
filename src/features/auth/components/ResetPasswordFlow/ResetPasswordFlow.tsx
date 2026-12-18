'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AuthLayout } from '@/features/auth/components/AuthLayout/AuthLayout';
import { AuthTabs } from '@/features/auth/components/AuthTabs/AuthTabs';
import { AuthFormHeader } from '@/features/auth/components/AuthFormHeader/AuthFormHeader';
import { AuthSteps } from '@/features/auth/components/AuthSteps/AuthSteps';
import { NewPasswordForm } from '@/features/auth/components/NewPasswordForm/NewPasswordForm';
import { VerificationForm } from '@/features/auth/components/VerificationForm/VerificationForm';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { Button } from '@/components/ui/Button/Button';
import { usePasswordReset } from '@/features/auth/hooks/usePasswordReset/usePasswordReset';
import { passwordReset } from '@/features/auth/services/passwordReset';
import { ROUTES } from '@/constants/routes';
export function ResetPasswordFlow({ linkToken }: { linkToken?: string }) {
  const params = useSearchParams();
  const token = linkToken ?? params.get('token') ?? undefined;
  const [phase, setPhase] = useState<'password' | 'complete'>();
  const recovery = usePasswordReset();
  const validation = useQuery({
    queryKey: ['password-reset-validation'],
    queryFn: ({ signal }) => passwordReset('validate', { token }, signal),
    retry: false,
    gcTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  useEffect(() => {
    if (validation.isSuccess && token)
      window.history.replaceState(null, '', '/reset-password');
  }, [validation.isSuccess, token]);
  const current = phase ?? validation.data?.phase;
  const password = current === 'password';
  return (
    <AuthLayout variant="forgotPassword">
      <AuthTabs />
      <AuthFormHeader
        title={
          current === 'complete'
            ? 'Password Updated'
            : password
              ? 'Create New Password'
              : 'Two-Factor Verification'
        }
        description={
          current === 'complete'
            ? 'Sign in using your new password and authenticator.'
            : password
              ? 'Use a new password. Your last five passwords cannot be reused.'
              : 'Enter the 6-digit code from your authenticator app.'
        }
        step={password || current === 'complete' ? 4 : 3}
        total={4}
      />
      {current !== 'complete' && <AuthSteps reset current={password ? 2 : 1} />}
      {validation.isPending ? (
        <div
          role="status"
          aria-label="Validating reset link"
          className="space-y-5 rounded-2xl border border-neutral-100 p-6"
        >
          <Skeleton className="h-6 w-2/3" />
          <div className="flex justify-center gap-2">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-10 rounded-xl" />
            ))}
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-10 w-1/2" />
          </div>
          <span className="sr-only">Validating reset link</span>
        </div>
      ) : validation.isError ? (
        <div className="space-y-4">
          <p role="alert" className="text-sm text-red-700">
            This reset link could not be validated. It may be invalid or
            expired.
          </p>
          <Button variant="outline" onClick={() => void validation.refetch()}>
            Retry validation
          </Button>
          <Link
            href={ROUTES.forgotPassword}
            className="ml-3 text-emerald-700 underline"
          >
            Request a new link
          </Link>
        </div>
      ) : current === 'complete' ? (
        <Link
          href={ROUTES.login}
          className="block rounded-lg bg-emerald-600 p-3 text-center text-sm text-white transition-colors hover:bg-emerald-700"
        >
          Back to Sign In
        </Link>
      ) : password ? (
        <>
          <p className="mb-4 text-xs text-slate-500">
            Password authorization expires after 10 minutes. Use at least 12
            characters, uppercase and lowercase letters, a number, and a symbol.
          </p>
          <NewPasswordForm
            reset
            blocked={recovery.blocked}
            submitPassword={async (values) => {
              const result = await recovery.submit('complete', {
                ...values,
                flowId: validation.data?.flowId ?? '',
              });
              if (!result) throw new Error('Recovery failed');
              setPhase('complete');
            }}
          />
        </>
      ) : (
        <VerificationForm
          reset
          blocked={recovery.blocked}
          submitCode={async (code) => {
            const result = await recovery.submit('verify-authenticator', {
              code,
              flowId: validation.data?.flowId ?? '',
            });
            if (!result) throw new Error('Verification failed');
            setPhase('password');
          }}
        />
      )}
      {recovery.error && (
        <div className="mt-4 space-y-3">
          <p role="alert" className="text-sm text-red-700">
            {recovery.error}
          </p>
          {recovery.blocked && (
            <Button variant="outline" onClick={() => window.location.reload()}>
              Reload
            </Button>
          )}
          <Link
            href={ROUTES.forgotPassword}
            className="block text-sm text-emerald-700 underline"
          >
            Request a new reset link
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
