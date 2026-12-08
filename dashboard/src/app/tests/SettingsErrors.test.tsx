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

test('nickname settings recover after load and reset failures', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  let loadFails = true;
  let saveFails = true;
  const url = '/api/guilds/guild-1/settings/nickname';
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === url) {
      if (!init?.method) {
        if (loadFails) {
          loadFails = false;
          return Promise.resolve(
            jsonResponse({ error: 'Nickname unavailable.' }, 503),
          );
        }
        return Promise.resolve(
          jsonResponse({ nickname: 'Existing', username: 'DimSum' }),
        );
      }
      if (saveFails) {
        saveFails = false;
        return Promise.resolve(
          jsonResponse({ error: 'Missing permission.' }, 403),
        );
      }
      return Promise.resolve(
        jsonResponse({ nickname: null, username: 'DimSum' }),
      );
    }
    return original(input, init);
  });
  window.location.hash = '#/servers/guild-1/settings';
  const user = userEvent.setup();
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Nickname unavailable.',
  );
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByLabelText('Bot nickname')).toHaveValue('Existing');
  await user.click(screen.getByRole('button', { name: 'Reset nickname' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Missing permission.',
  );
  expect(screen.getByLabelText('Bot nickname')).toHaveValue('Existing');
  await user.click(screen.getByRole('button', { name: 'Reset nickname' }));
  expect(await screen.findByText('Nickname saved.')).toBeVisible();
  expect(screen.getByLabelText('Bot nickname')).toHaveValue('');
  expect(fetch).toHaveBeenLastCalledWith(
    url,
    expect.objectContaining({
      method: 'PUT',
      body: JSON.stringify({ nickname: null }),
    }),
  );
});
