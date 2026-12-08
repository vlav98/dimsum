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

test('profile failures are displayed on the sign-in screen', async () => {
  vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({}, 503));
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load your profile (503).',
  );
  expect(
    screen.getByRole('link', { name: /continue with discord/i }),
  ).toBeVisible();
});

test('dashboard loading can recover after a server error', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  let fail = true;
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === '/api/guilds' && fail) {
      fail = false;
      return Promise.resolve(
        jsonResponse({ error: 'Guilds unavailable.' }, 503),
      );
    }
    return original(input, init);
  });
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Guilds unavailable.',
  );
  expect(
    screen.getByRole('heading', { name: 'Dashboard unavailable' }),
  ).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Online')).toBeVisible();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('sign-out failure keeps the session visible and a retry signs out', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  let fail = true;
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === '/api/auth/logout') {
      if (fail) {
        fail = false;
        return Promise.resolve(
          jsonResponse({ error: 'Sign-out failed.' }, 503),
        );
      }
      return Promise.resolve(jsonResponse(null, 204));
    }
    return original(input, init);
  });
  window.location.hash = '#/servers';
  render(<App />);
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Sign out' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Sign-out failed.',
  );
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Sign out' }));
  expect(
    await screen.findByRole('link', { name: /continue with discord/i }),
  ).toBeVisible();
  expect(window.location.hash).toBe('#/');
});
