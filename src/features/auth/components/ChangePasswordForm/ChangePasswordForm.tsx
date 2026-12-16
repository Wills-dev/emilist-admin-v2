'use client';
import Link from 'next/link';
import { useForm, useWatch } from 'react-hook-form';
import { ChevronLeft } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { PasswordField } from '@/features/auth/components/PasswordField/PasswordField';
import { PasswordRequirements } from '@/features/auth/components/PasswordRequirements/PasswordRequirements';
import { useChangePassword } from '@/features/auth/hooks/useChangePassword/useChangePassword';
import { changePasswordSchema } from '@/features/auth/schemas/changePasswordSchema';
export function ChangePasswordForm({ live = false }: { live?: boolean }) {
  if (live) return <LiveChangePasswordForm />;
  return <PasswordChangeFields />;
}
function LiveChangePasswordForm() {
  const state = useChangePassword();
  return <PasswordChangeFields state={state} />;
}
function PasswordChangeFields({
  state,
}: {
  state?: ReturnType<typeof useChangePassword>;
}) {
  const form = useForm<{
    currentPassword: string;
    password: string;
    confirmPassword: string;
  }>({
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
    mode: 'onChange',
  });
  const values = useWatch({ control: form.control });
  const result = changePasswordSchema.safeParse(values);
  const issues =
    form.formState.isDirty && !result.success ? result.error.issues : [];
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link
        href={ROUTES.profile}
        className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs text-neutral-500 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <ChevronLeft className="size-4" />
        Back to Profile
      </Link>
      <section className="rounded-xl bg-white p-6">
        <h1 className="text-xl font-semibold text-[#26332a]">
          Change Password
        </h1>
        <p className="mt-3 text-xs leading-5 text-[#788096]">
          {state
            ? 'Enter your current password and choose a new password.'
            : 'Password changes are unavailable until authentication is integrated. Fields below are local validation drafts.'}
        </p>
        <form
          noValidate
          onSubmit={form.handleSubmit(async (values) => {
            const parsed = changePasswordSchema.safeParse(values);
            if (!state || !parsed.success) return;
            const success = await state.submit({
              currentPassword: parsed.data.currentPassword,
              newPassword: parsed.data.password,
              confirmPassword: parsed.data.confirmPassword,
            });
            form.reset();
            if (success) form.setFocus('currentPassword');
          })}
          className="mt-6 space-y-5"
        >
          <fieldset
            disabled={
              state?.pending || state?.blocked || form.formState.isSubmitting
            }
            className="space-y-5 disabled:opacity-60"
          >
            {[
              { key: 'currentPassword', label: 'Current password' },
              { key: 'password', label: 'New password' },
              { key: 'confirmPassword', label: 'Confirm new password' },
            ].map((field) => (
              <div key={field.key}>
                <PasswordField
                  id={`change-${field.key}`}
                  label={field.label}
                  registration={form.register(
                    field.key as
                      'currentPassword' | 'password' | 'confirmPassword',
                  )}
                  error={
                    issues.find((issue) => issue.path[0] === field.key)?.message
                  }
                  autoComplete={
                    field.key === 'currentPassword'
                      ? 'current-password'
                      : 'new-password'
                  }
                />
                {field.key === 'password' && (
                  <div className="mt-3">
                    <PasswordRequirements password={values.password || ''} />
                  </div>
                )}
              </div>
            ))}
          </fieldset>
          {state?.error && (
            <p role="alert" className="text-sm text-rose-600">
              {state.error}
            </p>
          )}
          {state?.blocked && !state.error && (
            <p role="status" className="text-sm text-emerald-700">
              Your password has been updated.
            </p>
          )}
          <button
            type="submit"
            disabled={
              !state ||
              !result.success ||
              state.pending ||
              state.blocked ||
              form.formState.isSubmitting
            }
            title={
              !state ? 'Backend authentication integration required' : undefined
            }
            className="w-full rounded-lg bg-[#20c46b] px-4 py-3 text-sm text-white transition-colors duration-200 enabled:hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
          >
            {state?.pending || form.formState.isSubmitting
              ? 'Updating…'
              : 'Update Password'}
          </button>
        </form>
      </section>
    </div>
  );
}
