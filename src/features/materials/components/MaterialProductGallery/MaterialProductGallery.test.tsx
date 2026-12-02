import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { MaterialProductGallery } from './MaterialProductGallery';

it('browses supplied images and recovers from a failed image', () => {
  render(
    <MaterialProductGallery
      name="Sample product"
      images={[
        'https://res.cloudinary.com/dkdmwicti/image/upload/sample-one.png',
        'https://res.cloudinary.com/dkdmwicti/image/upload/sample-two.png',
      ]}
    />,
  );
  expect(screen.getByText('1 of 2')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Next product image' }));
  expect(screen.getByText('2 of 2')).toBeInTheDocument();
  fireEvent.error(screen.getByRole('img', { name: 'Sample product image 2' }));
  expect(
    screen.getByRole('img', { name: 'Sample product image unavailable' }),
  ).toBeInTheDocument();
});
it('shows missing images without fabricated media or downloads', () => {
  render(<MaterialProductGallery name="Sample product" images={[]} />);
  expect(screen.getByText('No images supplied')).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'Next product image' }),
  ).toBeDisabled();
  expect(screen.getByText('Attachments unavailable.')).toBeInTheDocument();
});
