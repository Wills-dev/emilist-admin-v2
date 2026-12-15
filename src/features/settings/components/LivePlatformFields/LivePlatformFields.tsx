import { Input } from '@/components/ui/Input/Input';
const FIELDS = [
  ['platformCommissionPercent', 'Platform Commission (%)'],
  ['minimumWithdrawalAmount', 'Minimum withdrawal'],
  ['maximumWithdrawalAmount', 'Maximum withdrawal'],
  ['minimumDepositAmount', 'Minimum Deposit Limit'],
  ['vat', 'VAT (%)'],
  ['costPerDay', 'Cost per day'],
  ['costPerClick', 'Cost per click'],
  ['certificateVerificationPrice', 'Certificate verification price'],
  ['userVerificationPrice', 'User verification price'],
  ['businessVerificationPrice', 'Business verification price'],
] as const;
export function LivePlatformFields({
  platform,
}: {
  platform?: Record<string, unknown>;
}) {
  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-3">
      {FIELDS.map(([key, label]) => (
        <label key={key} className="min-w-0 text-xs">
          {label}
          <span className="mt-2 flex min-w-0 gap-2">
            {key.includes('Withdrawal') &&
              typeof platform?.withdrawalCurrency === 'string' && (
                <span className="flex w-16 shrink-0 items-center justify-center rounded-lg border-4 border-neutral-100 bg-white text-xs text-neutral-500">
                  {platform.withdrawalCurrency}
                </span>
              )}
            <Input
              aria-label={label}
              readOnly
              value={
                typeof platform?.[key] === 'number' &&
                Number.isFinite(platform[key])
                  ? key === 'platformCommissionPercent' || key === 'vat'
                    ? String(platform[key])
                    : platform[key].toLocaleString('en-NG', {
                        maximumFractionDigits: 20,
                      })
                  : '—'
              }
              className="min-w-0 bg-neutral-100"
            />
          </span>
        </label>
      ))}
    </div>
  );
}
