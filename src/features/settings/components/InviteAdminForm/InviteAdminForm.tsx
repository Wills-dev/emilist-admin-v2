'use client';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button/Button';
import {
  createAdminSchema,
  type CreateAdmin,
} from '@/features/settings/schemas/createAdminSchema';
import { inviteAdminSchema } from '@/features/settings/schemas/adminDraftSchemas';
export function InviteAdminForm({
  onInvite,
  onCancel,
  pending = false,
  blocked = false,
  error,
  allowed = true,
}: {
  onInvite?: (values: CreateAdmin) => Promise<boolean>;
  onCancel?: () => void;
  pending?: boolean;
  blocked?: boolean;
  error?: string;
  allowed?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    department: string;
    mobile: string;
    jobTitle: string;
  }>({
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      role: onInvite ? 'admin' : '',
      mobile: '',
      jobTitle: '',
      department: 'Operations',
    },
    mode: 'onChange',
  });
  const fields = [
    { key: 'email', label: 'Email address', placeholder: 'admin@example.test' },
    { key: 'firstName', label: 'First name', placeholder: 'First name' },
    { key: 'lastName', label: 'Last name', placeholder: 'Last name' },
    ...(onInvite
      ? ([
          { key: 'mobile', label: 'Mobile', placeholder: '+2348012345678' },
          {
            key: 'jobTitle',
            label: 'Job title',
            placeholder: 'Growth Manager',
          },
        ] as const)
      : ([{ key: 'role', label: 'Role', placeholder: 'Role label' }] as const)),
  ] as const;
  const control =
    'mt-2 h-10 w-full min-w-0 rounded-xl border-0 bg-[#eeeeee] px-3 text-xs text-neutral-600 focus-visible:outline-2 focus-visible:outline-emerald-600';
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        if (onInvite && allowed) {
          const parsed = createAdminSchema.safeParse(values);
          if (parsed.success) await onInvite(parsed.data);
        }
      })}
      className="grid gap-4 sm:grid-cols-2"
    >
      <fieldset
        disabled={pending}
        className="grid gap-4 disabled:opacity-60 sm:col-span-2 sm:grid-cols-2"
      >
        {fields.map((field) => (
          <label
            key={field.key}
            className={`min-w-0 text-xs text-neutral-600 ${field.key === 'email' ? 'sm:col-span-2' : ''}`}
          >
            {field.label}
            <input
              aria-label={field.label}
              type={field.key === 'email' ? 'email' : 'text'}
              autoComplete="off"
              maxLength={
                field.key === 'email' ? 254 : field.key === 'mobile' ? 30 : 80
              }
              placeholder={field.placeholder}
              aria-invalid={!!errors[field.key]}
              aria-describedby={
                errors[field.key] ? `invite-${field.key}-error` : undefined
              }
              {...register(field.key, {
                validate: (value) => {
                  const parsed = (
                    onInvite
                      ? createAdminSchema.shape[field.key]
                      : inviteAdminSchema.shape[
                          field.key as keyof typeof inviteAdminSchema.shape
                        ]
                  ).safeParse(value);
                  return (
                    parsed.success ||
                    parsed.error.issues[0]?.message ||
                    'Enter a valid value.'
                  );
                },
              })}
              className={control}
            />
            {errors[field.key] && (
              <span
                role="alert"
                id={`invite-${field.key}-error`}
                className="mt-1 block text-[10px] text-rose-600"
              >
                {errors[field.key]?.message}
              </span>
            )}
          </label>
        ))}
        <label className="text-xs text-neutral-600">
          Department
          <select {...register('department')} className={control}>
            {['Operations', 'Product', 'Finance', 'Support'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        {onInvite && (
          <label className="text-xs text-neutral-600">
            Role
            <select {...register('role')} className={control}>
              <option value="admin">Admin</option>
            </select>
          </label>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="text-xs text-rose-600 sm:col-span-2">
          {error}
        </p>
      )}
      {onInvite && (
        <div className="flex justify-end gap-3 sm:col-span-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={pending || blocked || !allowed}>
            {pending ? 'Inviting…' : 'Invite Admin'}
          </Button>
        </div>
      )}
    </form>
  );
}
