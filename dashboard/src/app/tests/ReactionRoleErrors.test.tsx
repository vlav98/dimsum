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

test('failed edits and cancelled or rejected deletes keep reaction-role messages', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  const url = '/api/guilds/guild-1/reaction-roles/message-1';
  vi.mocked(fetch).mockImplementation((input, init) =>
    input === url
      ? Promise.resolve(
          jsonResponse({ error: 'Discord rejected the change.' }, 403),
        )
      : original(input, init),
  );
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  const message = await screen.findByText('Pick a role');
  const row = message.closest('li')!;
  vi.mocked(window.confirm).mockReturnValueOnce(false);
  await user.click(within(row).getByRole('button', { name: 'Delete' }));
  expect(fetch).not.toHaveBeenCalledWith(
    url,
    expect.objectContaining({ method: 'DELETE' }),
  );
  await user.click(within(row).getByRole('button', { name: 'Edit' }));
  const input = screen.getByLabelText('Message');
  await user.clear(input);
  await user.type(input, 'Draft role message');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Discord rejected the change.',
  );
  expect(input).toHaveValue('Draft role message');
  expect(within(row).getByText('Pick a role')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Cancel editing' }));
  await user.click(within(row).getByRole('button', { name: 'Delete' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Discord rejected the change.',
  );
  expect(within(row).getByText('Pick a role')).toBeVisible();
});

test('reaction role mappings can be removed and are limited to ten', async () => {
  mockDashboard();
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole('heading', { name: 'Configured messages' });
  for (let count = 1; count < 10; count++) {
    await user.click(screen.getByRole('button', { name: 'Add pair' }));
  }
  expect(
    screen.queryByRole('button', { name: 'Add pair' }),
  ).not.toBeInTheDocument();
  expect(screen.getByLabelText('Emoji 10')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Remove mapping 6' }));
  expect(screen.queryByLabelText('Emoji 10')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Add pair' })).toBeVisible();
});
