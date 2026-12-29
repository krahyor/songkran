import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Home } from './home';

test('renders the project name and the selected greeting', () => {
  render(<Home name="Example" greeting="Welcome" />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Example');
  expect(screen.getByText('Welcome')).toBeTruthy();
});
