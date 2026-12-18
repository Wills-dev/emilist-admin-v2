'use client';
import Link from 'next/link';
import { useState } from 'react';
import { usePasswordReset } from '@/features/auth/hooks/usePasswordReset/usePasswordReset';
import { ROUTES } from '@/constants/routes';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button/Button';
import { Input } from '@/components/ui/Input/Input';
import { AuthField } from '@/features/auth/components/AuthField/AuthField';
import { AuthActions } from '@/features/auth/components/AuthActions/AuthActions';
import { emailSchema } from '@/features/auth/schemas/authSchemas';

export function ForgotPasswordForm() {
  const recovery = usePasswordReset();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>({
    mode: 'onChange',
    defaultValues: { email: '' },
  });
  if (sent)
    return (
      <div className="space-y-5">
        <p
          role="status"
          className="rounded-xl bg-emerald-50 p-5 text-sm text-emerald-800"
        >
          If an eligible account exists, a reset link will be emailed. The link
          expires after 30 minutes.
        </p>
        <Link
          href={ROUTES.login}
          className="text-sm text-emerald-700 underline"
        >
          Back to Sign In
        </Link>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="ml-4 text-sm text-emerald-700 underline"
        >
          Request another link
        </button>
      </div>
    );
  return (
    <form
      noValidate
      aria-busy={recovery.pending}
      onSubmit={handleSubmit(async ({ email }) => {
        if (await recovery.submit('request', { email })) setSent(true);
      })}
    >
      <AuthField
        id="recovery-email"
        label="Enter Work Email"
        error={errors.email?.message}
      >
        <Input
          id="recovery-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'recovery-email-error' : undefined}
          {...register('email', {
            validate: (value) =>
              emailSchema.safeParse(value).success ||
              'Enter a valid work email address.',
          })}
        />
      </AuthField>
      {recovery.error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {recovery.error}
        </p>
      )}
      {recovery.blocked && (
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => window.location.reload()}
        >
          Reload
        </Button>
      )}
      <AuthActions
        backHref={ROUTES.login}
        submitLabel={
          recovery.pending ? 'Sending Reset Link' : 'Send Reset Link'
        }
        disabled={recovery.pending || recovery.blocked}
      />
    </form>
  );
}
