import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { DeliveryProvider } from '../../delivery/session';
import { Home } from './home';
test('matches Thai product searches to the shop that sells them', () => {
  render(
    <DeliveryProvider>
      <Home query="ผัดไทย" />
    </DeliveryProvider>,
  );
  expect(screen.getByRole('heading', { name: 'ครัวบ้านอารีย์' })).toBeTruthy();
  expect(screen.queryByRole('heading', { name: 'Berry & Bloom' })).toBeNull();
});
