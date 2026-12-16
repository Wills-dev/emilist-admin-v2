'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useIsMutating } from '@tanstack/react-query';
import { SettingsSection } from '@/features/settings/components/SettingsSection/SettingsSection';
import { LivePlatformFields } from '@/features/settings/components/LivePlatformFields/LivePlatformFields';
import {
  PLATFORM_FIELDS,
  type PlatformField,
} from '@/features/settings/constants/platformFields';
import { updatePlatformSettingsSchema } from '@/features/settings/schemas/updatePlatformSettingsSchema';
import { useUpdatePlatformSettings } from '@/features/settings/hooks/useUpdatePlatformSettings/useUpdatePlatformSettings';
import { Button } from '@/components/ui/Button/Button';
import { Input } from '@/components/ui/Input/Input';
export function LivePlatformSettings({
  platform,
  allowed,
}: {
  platform?: Record<string, unknown>;
  allowed: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const state = useUpdatePlatformSettings();
  const mutating =
    useIsMutating({ mutationKey: ['settings-platform-update'] }) > 0;
  const {
    register,
    reset,
    handleSubmit,
    setError,
    formState: { errors, dirtyFields, isSubmitting },
  } = useForm<Record<PlatformField, string>>();
  const pending = state.pending || isSubmitting;
  return (
    <SettingsSection
      title="Platform Settings"
      description="Manage platform rules, roles, staff access and security policies"
      action={
        <Button
          disabled={!platform || pending || state.uncertain}
          className="h-8 text-xs"
          onClick={() => {
            if (editing) {
              setEditing(false);
              return;
            }
            if (!allowed) {
              toast.error('Only super admins can edit platform settings.');
              return;
            }
            reset(
              Object.fromEntries(
                PLATFORM_FIELDS.map(([key]) => [
                  key,
                  typeof platform?.[key] === 'number'
                    ? platform[key].toLocaleString('en-NG', {
                        maximumFractionDigits: 20,
                      })
                    : typeof platform?.[key] === 'string'
                      ? platform[key]
                      : '',
                ]),
              ) as Record<PlatformField, string>,
            );
            setEditing(true);
          }}
        >
          {editing ? 'Cancel edits' : 'Edit'}
        </Button>
      }
    >
      {editing ? (
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit(async (values) => {
            if (!allowed) {
              toast.error('Only super admins can edit platform settings.');
              return;
            }
            const changes: Record<string, string | number> = {};
            for (const [key] of PLATFORM_FIELDS) {
              if (!dirtyFields[key]) continue;
              const value = values[key].trim();
              if (key === 'email' || key === 'withdrawalCurrency')
                changes[key] = value;
              else {
                if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value)) {
                  setError(key, {
                    message: 'Enter a valid nonnegative amount.',
                  });
                  return;
                }
                changes[key] = Number(value.replaceAll(',', ''));
              }
            }
            const parsed = updatePlatformSettingsSchema.safeParse(changes);
            if (!parsed.success) {
              for (const issue of parsed.error.issues) {
                const key = issue.path[0];
                if (
                  typeof key === 'string' &&
                  PLATFORM_FIELDS.some(([field]) => field === key)
                )
                  setError(key as PlatformField, { message: issue.message });
                else setError('root', { message: issue.message });
              }
              return;
            }
            const min =
                parsed.data.minimumWithdrawalAmount ??
                platform?.minimumWithdrawalAmount,
              max =
                parsed.data.maximumWithdrawalAmount ??
                platform?.maximumWithdrawalAmount;
            if (
              typeof min === 'number' &&
              typeof max === 'number' &&
              max < min
            ) {
              setError('maximumWithdrawalAmount', {
                message: 'Maximum withdrawal must be at least the minimum.',
              });
              return;
            }
            if (await state.submit(parsed.data)) setEditing(false);
          })}
        >
          <fieldset
            disabled={pending || state.uncertain}
            className="grid gap-4 disabled:opacity-60 md:grid-cols-3"
          >
            {PLATFORM_FIELDS.map(([key, label]) => (
              <label key={key} className="min-w-0 text-xs text-slate-600">
                {label}
                {key === 'withdrawalCurrency' ? (
                  <select
                    {...register(key)}
                    aria-invalid={!!errors[key]}
                    className="mt-2 h-12 w-full rounded-xl bg-neutral-100 px-3 outline-none focus:ring-2 focus:ring-emerald-600/30"
                  >
                    <option value="">Select currency</option>
                    {['NGN', 'GBP', 'USD', 'EUR'].map((currency) => (
                      <option key={currency}>{currency}</option>
                    ))}
                  </select>
                ) : (
                  <Input
                    {...register(key)}
                    inputMode={key === 'email' ? 'email' : 'decimal'}
                    aria-label={label}
                    aria-invalid={!!errors[key]}
                    className="mt-2 bg-neutral-100"
                  />
                )}
                {errors[key] && (
                  <span
                    role="alert"
                    className="mt-1 block text-xs text-rose-600"
                  >
                    {errors[key]?.message}
                  </span>
                )}
              </label>
            ))}
          </fieldset>
          {errors.root && (
            <p role="alert" className="text-xs text-rose-600">
              {errors.root.message}
            </p>
          )}
          {state.error && (
            <p role="alert" className="text-xs text-rose-600">
              {state.error}
            </p>
          )}
          <Button
            type="submit"
            disabled={pending || mutating || state.uncertain}
          >
            {pending ? 'Saving…' : 'Save Changes'}
          </Button>
        </form>
      ) : (
        <LivePlatformFields platform={platform} />
      )}
    </SettingsSection>
  );
}
