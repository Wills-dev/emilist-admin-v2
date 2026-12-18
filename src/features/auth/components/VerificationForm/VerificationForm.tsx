'use client';
import { ROUTES } from '@/constants/routes';
import { Controller, useForm } from 'react-hook-form';
import { OtpInput } from '@/features/auth/components/OtpInput/OtpInput';
import { AuthAccountSummary } from '@/features/auth/components/AuthAccountSummary/AuthAccountSummary';
import { AuthActions } from '@/features/auth/components/AuthActions/AuthActions';
import { otpSchema } from '@/features/auth/schemas/authSchemas';

export function VerificationForm({
  reset = false,
  enrollment = false,
  submitCode,
  blocked = false,
}: {
  reset?: boolean;
  enrollment?: boolean;
  submitCode?: (code: string) => Promise<void>;
  blocked?: boolean;
}) {
  const {
    control,
    handleSubmit,
    setError,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<{ code: string }>({
    mode: 'onChange',
    defaultValues: { code: '' },
  });
  return (
    <form
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(async ({ code }) => {
        if (!submitCode || blocked || isSubmitting) return;
        try {
          await submitCode(code);
          resetField('code');
        } catch {
          setError('root', {
            message:
              'Unable to verify your code. Check the recovery message and try again.',
          });
        }
      })}
    >
      <div className="rounded-2xl border border-dashed border-neutral-100 bg-neutral-50/80 px-3 py-6 sm:px-6">
        {!enrollment && !submitCode && <AuthAccountSummary />}
        <Controller
          control={control}
          name="code"
          rules={{
            validate: (value) =>
              otpSchema.safeParse(value).success || 'Enter all six digits.',
          }}
          render={({ field, fieldState }) => (
            <OtpInput
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <p className="mt-4 text-center text-xs text-slate-500">
          Enter the code from your authenticator app.
        </p>
      </div>
      {errors.root?.message && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {errors.root.message}
        </p>
      )}
      <AuthActions
        backHref={ROUTES.login}
        backLabel={
          reset || enrollment ? 'Back to Sign In' : 'Back to Password Sign In'
        }
        submitLabel={
          isSubmitting
            ? 'Verifying Code'
            : enrollment
              ? 'Activate Account & Sign In'
              : reset
                ? 'Verify Code'
                : 'Complete Sign In'
        }
        disabled={!submitCode || isSubmitting || blocked}
        unavailable={
          submitCode
            ? undefined
            : 'Code verification is unavailable until the authentication service is connected.'
        }
      />
      <p className="mt-6 border-t border-neutral-100 pt-5 text-center text-[11px] leading-5 text-slate-500">
        Lost access to your authenticator? Contact your administrator for help.
      </p>
    </form>
  );
}
