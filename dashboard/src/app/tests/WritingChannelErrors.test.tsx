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

test('a rejected writing channel is not reported as configured', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation((input, init) =>
    input === '/api/guilds/guild-1/settings/writing' && init?.method === 'PUT'
      ? Promise.resolve(jsonResponse({ error: 'Channel not writable.' }, 400))
      : original(input, init),
  );
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await user.click(
    await screen.findByRole('tab', { name: 'Productivity & sharing' }),
  );
  const channel = await screen.findByRole('combobox', {
    name: 'Dedicated writing channel',
  });
  await user.click(channel);
  await user.click(screen.getByRole('option', { name: '# general' }));
  await user.click(
    screen.getByRole('button', { name: 'Save writing channel' }),
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Channel not writable.',
  );
  expect(channel).toHaveValue('# general');
  expect(
    screen.queryByText('Community prompt posting is configured.'),
  ).not.toBeInTheDocument();
});
