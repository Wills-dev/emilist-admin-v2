import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { MaterialProductThumbnail } from './MaterialProductThumbnail';

it('renders supported thumbnails with a fallback after an image failure', () => {
  render(
    <MaterialProductThumbnail
      name="Sample steel"
      src="https://res.cloudinary.com/dkdmwicti/image/upload/sample-test.png"
    />,
  );
  const image = screen.getByRole('img', { name: 'Sample steel product image' });
  expect(image).toHaveAttribute(
    'src',
    expect.stringContaining('/_next/image?'),
  );
  fireEvent.error(image);
  expect(
    screen.getByRole('img', { name: 'Sample steel image unavailable' }),
  ).toBeInTheDocument();
});
it('uses a placeholder for unsupported image sources', () => {
  render(
    <MaterialProductThumbnail
      name="Sample steel"
      src="https://unconfirmed.example.invalid/image.png"
    />,
  );
  expect(
    screen.getByRole('img', { name: 'Sample steel image unavailable' }),
  ).toBeInTheDocument();
});
