export const PLATFORM_FIELDS = [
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
  ['withdrawalCurrency', 'Withdrawal currency'],
  ['email', 'Support email'],
] as const;
export type PlatformField = (typeof PLATFORM_FIELDS)[number][0];
