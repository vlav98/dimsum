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

test('a history failure is shown instead of an indefinite loading message', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation((input, init) =>
    String(input).endsWith('/art-challenges/history')
      ? Promise.resolve(jsonResponse({ error: 'History unavailable.' }, 503))
      : original(input, init),
  );
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('tab', { name: 'antiArtBlock' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'History unavailable.',
  );
  expect(screen.queryByText('Loading history…')).not.toBeInTheDocument();
});

test('completed challenges paginate without changing active challenges', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation((input, init) =>
    String(input).endsWith('/art-challenges/history')
      ? Promise.resolve(
          jsonResponse(
            Array.from({ length: 6 }, (_, index) => ({
              threadId: `old-${index}`,
              endedAt: 1800000000000,
            })),
          ),
        )
      : original(input, init),
  );
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('tab', { name: 'antiArtBlock' }));
  expect(
    await screen.findAllByRole('link', {
      name: 'Open completed challenge thread',
    }),
  ).toHaveLength(5);
  await user.click(screen.getByRole('button', { name: 'Next history page' }));
  expect(
    screen.getAllByRole('link', { name: 'Open completed challenge thread' }),
  ).toHaveLength(1);
  expect(
    screen.getByRole('link', { name: 'Open challenge thread' }),
  ).toBeVisible();
  await user.click(
    screen.getByRole('button', { name: 'Previous history page' }),
  );
  expect(
    screen.getAllByRole('link', { name: 'Open completed challenge thread' }),
  ).toHaveLength(5);
});
