import { expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import {
  jsonResponse,
  mockDashboard,
} from '../../test/dashboard/mockDashboard';
import { setupDashboardTests } from '../../test/dashboard/setup';

setupDashboardTests();

test('saved prompts do not show an empty result on load failure and can refresh', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  let fail = true;
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === '/api/me/saved-prompts' && fail) {
      fail = false;
      return Promise.resolve(
        jsonResponse({ error: 'Prompts unavailable.' }, 503),
      );
    }
    return original(input, init);
  });
  window.location.hash = '#/saved';
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Prompts unavailable.',
  );
  expect(
    screen.queryByText('No saved prompts match this filter.'),
  ).not.toBeInTheDocument();
  await userEvent.click(
    screen.getByRole('button', { name: 'Refresh prompts' }),
  );
  expect(await screen.findByText('My saved OC')).toBeVisible();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
