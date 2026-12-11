'use client';
import { MaterialActionDialog } from '@/features/materials/components/MaterialActionDialog/MaterialActionDialog';
import { useInitiateOrderReturn } from '@/features/materials/hooks/useInitiateOrderReturn/useInitiateOrderReturn';
import { formatMaterialPrice } from '@/features/materials/helpers/formatMaterialPrice';
import type { LiveMaterialOrderDetails } from '@/features/materials/helpers/readMaterialOrderDetails';
import type { LiveMaterialOrder } from '@/features/materials/helpers/readMaterialOrders';
export function LiveOrderReturnDialog({
  orderId,
  order,
  disabled,
  details,
}: {
  orderId: string;
  order?: LiveMaterialOrder;
  disabled?: boolean;
  details?: LiveMaterialOrderDetails;
}) {
  const submission = useInitiateOrderReturn(orderId);
  return (
    <MaterialActionDialog
      variant="return"
      disabled={disabled}
      submission={submission}
      summary={{
        name: order?.productName ?? `Order ${orderId}`,
        merchant: order?.merchant.name ?? 'Merchant unavailable',
        image: order?.thumbnail,
        price:
          order?.salePrice === undefined
            ? '—'
            : formatMaterialPrice(order.salePrice, details?.currency),
        quantity:
          order?.quantity === undefined
            ? '—'
            : `${order.quantity.toLocaleString('en-NG')}${order.quantityMetric ? ` ${order.quantityMetric}` : ''}`,
        reference: orderId,
      }}
    />
  );
}
