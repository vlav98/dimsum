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

test('daily schedule failures expose retry and keep the form editable', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  let loadFails = true;
  const url = '/api/guilds/guild-1/settings/daily';
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === url) {
      if (init?.method === 'PUT')
        return Promise.resolve(
          jsonResponse({ error: 'Schedule rejected.' }, 400),
        );
      if (loadFails) {
        loadFails = false;
        return Promise.resolve(
          jsonResponse({ error: 'Schedule unavailable.' }, 503),
        );
      }
    }
    return original(input, init);
  });
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await user.click(
    await screen.findByRole('tab', { name: 'Productivity & sharing' }),
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Schedule unavailable.',
  );
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByLabelText('Enable daily posts');
  await user.selectOptions(screen.getByLabelText('Daily content'), 'challenge');
  await user.click(screen.getByRole('button', { name: 'Save daily schedule' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Schedule rejected.',
  );
  expect(screen.getByLabelText('Daily content')).toHaveValue('challenge');
  expect(screen.queryByText('Daily schedule saved.')).not.toBeInTheDocument();
});
