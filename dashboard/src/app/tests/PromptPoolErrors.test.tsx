import { expect, test, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import {
  jsonResponse,
  mockDashboard,
} from '../../test/dashboard/mockDashboard';
import { setupDashboardTests } from '../../test/dashboard/setup';

setupDashboardTests();

test('prompt pool retries loading and retains the mode when saving fails', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  const base = '/api/guilds/guild-1/prompt-pool';
  let fail = true;
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === base) {
      if (fail) {
        fail = false;
        return Promise.resolve(
          jsonResponse({ error: 'Pool unavailable.' }, 503),
        );
      }
      return Promise.resolve(
        jsonResponse({ mode: 'builtin_custom', entries: [] }),
      );
    }
    if (input === `${base}/mode`)
      return Promise.resolve(jsonResponse({ error: 'Mode rejected.' }, 403));
    return original(input, init);
  });
  window.location.hash = '#/servers/guild-1/prompt-pool';
  const user = userEvent.setup();
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Pool unavailable.',
  );
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  const mode = await screen.findByLabelText('Generator pool');
  await user.selectOptions(mode, 'custom_only');
  expect(await screen.findByRole('alert')).toHaveTextContent('Mode rejected.');
  expect(mode).toHaveValue('builtin_custom');
});

test('failed edits and cancelled deletion preserve a custom entry', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  const base = '/api/guilds/guild-1/prompt-pool';
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === base)
      return Promise.resolve(
        jsonResponse({
          mode: 'builtin_custom',
          entries: [
            {
              id: 'entry-1',
              kind: 'twist',
              content: 'Original',
              enabled: true,
            },
          ],
        }),
      );
    if (input === `${base}/entries/entry-1` && init?.method === 'PUT')
      return Promise.resolve(jsonResponse({ error: 'Edit rejected.' }, 400));
    return original(input, init);
  });
  window.location.hash = '#/servers/guild-1/prompt-pool';
  const user = userEvent.setup();
  render(<App />);
  const row = (await screen.findByText('Original')).closest('li')!;
  vi.mocked(window.confirm).mockReturnValueOnce(false);
  await user.click(within(row).getByRole('button', { name: 'Delete' }));
  expect(fetch).not.toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ method: 'DELETE' }),
  );
  await user.click(within(row).getByRole('button', { name: 'Edit' }));
  const input = within(row).getByLabelText(/Entry text/);
  await user.clear(input);
  await user.type(input, 'Draft');
  await user.click(within(row).getByRole('button', { name: 'Save entry' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Edit rejected.');
  expect(input).toHaveValue('Draft');
  await user.click(within(row).getByRole('button', { name: 'Cancel' }));
  expect(within(row).getByText('Original')).toBeVisible();
});
