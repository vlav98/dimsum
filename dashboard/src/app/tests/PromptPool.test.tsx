import { expect, test, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import {
  jsonResponse,
  mockDashboard,
} from '../../test/dashboard/mockDashboard';
import { setupDashboardTests } from '../../test/dashboard/setup';
import type { PoolEntry } from '../../features/prompt-pools/types';

setupDashboardTests();

test('managers can configure, add, edit, disable and delete pool entries', async () => {
  mockDashboard();
  const originalFetch = vi.mocked(fetch).getMockImplementation()!;
  const base = '/api/guilds/guild-1/prompt-pool';
  let entries: PoolEntry[] = [];
  vi.mocked(fetch).mockImplementation(async (input, init) => {
    const url = String(input);
    if (url === base) return jsonResponse({ mode: 'builtin_custom', entries });
    if (url === `${base}/mode`)
      return jsonResponse(JSON.parse(String(init?.body)));
    if (url === `${base}/entries` && init?.method === 'POST') {
      const item = {
        id: 'entry-1',
        ...JSON.parse(String(init.body)),
      } as PoolEntry;
      entries = [...entries, item];
      return jsonResponse(item, 201);
    }
    if (url === `${base}/entries/entry-1` && init?.method === 'PUT') {
      const item = {
        id: 'entry-1',
        ...JSON.parse(String(init.body)),
      } as PoolEntry;
      entries = [item];
      return jsonResponse(item);
    }
    if (url === `${base}/entries/entry-1` && init?.method === 'DELETE') {
      entries = [];
      return jsonResponse(null, 204);
    }
    return originalFetch(input, init);
  });
  window.location.hash = '#/servers/guild-1/prompt-pool';
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole('heading', { name: 'Custom prompt pools' });
  await user.selectOptions(
    await screen.findByLabelText('Generator pool'),
    'custom_only',
  );
  await user.selectOptions(screen.getByLabelText('Category'), 'twist');
  await user.type(screen.getByLabelText(/Entry text/), 'The moon is a door.');
  await user.click(screen.getByRole('button', { name: 'Add entry' }));
  const row = (await screen.findByText('The moon is a door.')).closest('li')!;
  await user.click(within(row).getByRole('button', { name: 'Edit' }));
  await user.clear(within(row).getByLabelText(/Entry text/));
  await user.type(
    within(row).getByLabelText(/Entry text/),
    'The door is the moon.',
  );
  await user.click(within(row).getByRole('button', { name: 'Save entry' }));
  await user.click(within(row).getByRole('button', { name: 'Disable' }));
  await within(row).findByText('Plot twist · Disabled');
  await user.click(within(row).getByRole('button', { name: 'Delete' }));
  await waitFor(() =>
    expect(screen.queryByText('The door is the moon.')).not.toBeInTheDocument(),
  );
  expect(fetch).toHaveBeenCalledWith(
    `${base}/mode`,
    expect.objectContaining({
      method: 'PUT',
      body: JSON.stringify({ mode: 'custom_only' }),
    }),
  );
});
