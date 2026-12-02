import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { MaterialProductActions } from './MaterialProductActions';
import { readMaterialProductsPresentation } from '@/features/materials/helpers/readMaterialProductsPresentation';

it.each([
  ['pending', 'List Product', 'Delist Product'],
  ['listed', 'Delist Product', 'List Product'],
])(
  'offers the correct action for %s and working info links',
  async (status, action, other) => {
    const product = readMaterialProductsPresentation({
      data: {
        products: [
          {
            id: 'sample-product',
            name: 'Sample product',
            status,
            merchant: {
              _id: 'sample-merchant',
              firstName: 'Sample',
              lastName: 'Merchant',
            },
          },
        ],
      },
    }).rows[0];
    if (!product) throw new Error('Expected product');
    render(<MaterialProductActions product={product} />);
    const trigger = screen.getByLabelText('Actions for Sample product');
    fireEvent.click(trigger);
    expect(
      await screen.findByRole('link', { name: 'View Info' }),
    ).toHaveAttribute('href', '/materials/listings/sample-product');
    expect(screen.getByRole('link', { name: 'View Merchant' })).toHaveAttribute(
      'href',
      '/customers/sample-merchant',
    );
    expect(
      screen.getByRole('button', { name: `${action} — unavailable` }),
    ).toBeDisabled();
    expect(
      screen.queryByRole('button', { name: `${other} — unavailable` }),
    ).not.toBeInTheDocument();
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(trigger.closest('details')).not.toHaveAttribute('open');
  },
);
