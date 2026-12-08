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

test('a non-manager cannot open server command settings directly', async () => {
  mockDashboard();
  window.location.hash = '#/servers/guild-2/commands';
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Manage Server permission is required',
  );
  expect(fetch).not.toHaveBeenCalledWith(
    expect.stringContaining('/api/guilds/guild-2/'),
    expect.anything(),
  );
});

test('command settings can retry when a required resource fails', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  let fail = true;
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === '/api/guilds/guild-1/roles' && fail) {
      fail = false;
      return Promise.resolve(
        jsonResponse({ error: 'Roles unavailable.' }, 503),
      );
    }
    return original(input, init);
  });
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Roles unavailable.',
  );
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(
    await screen.findByRole('heading', { name: 'Configured messages' }),
  ).toBeVisible();
});
