import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders CampusHub app', () => {
  render(<App />);
  const heading = screen.getByText(/CampusHub/i);
  expect(heading).toBeDefined();
});
