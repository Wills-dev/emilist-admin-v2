import { expect, it } from 'vitest';
import { liveMaterialOrderColumns } from './liveMaterialOrderColumns';
import { readMaterialOrders } from './readMaterialOrders';
const priceColumn = liveMaterialOrderColumns.find(
  (column) => column.id === 'price',
)!;
it.each([
  ['NGN', '₦'],
  ['GBP', '£'],
  ['USD', '$'],
  ['EUR', '€'],
])('uses each order currency for %s, including zero', (currency, symbol) => {
  const rows = readMaterialOrders({
    data: {
      orders: [
        { salePrice: 15000, currency },
        { salePrice: 0, currency },
      ],
    },
  }).rows;
  expect(priceColumn.cell(rows[0]!)).toContain(symbol);
  expect(priceColumn.cell(rows[0]!)).toContain('15,000');
  expect(priceColumn.cell(rows[1]!)).toContain(symbol);
  expect(priceColumn.cell(rows[1]!)).toContain('0');
});
it('keeps missing prices unavailable and never assumes a currency', () => {
  const rows = readMaterialOrders({
    data: {
      orders: [
        { salePrice: 15000 },
        {},
        { salePrice: 15000, currency: 'invalid' },
      ],
    },
  }).rows;
  expect(priceColumn.cell(rows[0]!)).toBe('15,000');
  expect(priceColumn.cell(rows[1]!)).toBe('—');
  expect(priceColumn.cell(rows[2]!)).toBe('15,000');
});
