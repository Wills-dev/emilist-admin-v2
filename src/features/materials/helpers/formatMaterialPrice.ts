export function formatMaterialPrice(price: number, currency?: string) {
  if (!currency || !/^[A-Z]{3}$/.test(currency))
    return price.toLocaleString('en-NG');
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(price);
}
