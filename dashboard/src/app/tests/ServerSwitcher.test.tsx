import { expect, test } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import ServerSwitcher from '../components/ServerSwitcher/ServerSwitcher';
import { mockDashboard } from '../../test/dashboard/mockDashboard';
import { setupDashboardTests } from '../../test/dashboard/setup';

setupDashboardTests();

test('switches between shared servers and respects management permissions', async () => {
  mockDashboard();
  const user = userEvent.setup();
  render(<App />);
  const select = await screen.findByRole('combobox', { name: 'Switch server' });
  expect(select).toHaveValue('');
  expect(
    within(select).getByRole('option', { name: 'Test Server' }),
  ).toBeInTheDocument();
  expect(
    within(select).getByRole('option', { name: 'Member Server' }),
  ).toBeInTheDocument();
  expect(
    within(select).queryByRole('option', { name: 'Absent Server' }),
  ).not.toBeInTheDocument();

  await user.selectOptions(select, 'guild-1');
  await waitFor(() =>
    expect(window.location.hash).toBe('#/servers/guild-1/settings'),
  );
  expect(
    await screen.findByLabelText('Prefix (1–5 characters)'),
  ).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'Commands' }));
  await waitFor(() =>
    expect(window.location.hash).toBe('#/servers/guild-1/commands'),
  );
  await user.selectOptions(select, 'guild-2');
  await waitFor(() =>
    expect(window.location.hash).toBe('#/servers/guild-2/saved'),
  );
  expect(
    await screen.findByRole('heading', { name: 'Saved in Member Server' }),
  ).toBeInTheDocument();
  expect(select).toHaveValue('guild-2');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();

  await user.selectOptions(select, 'guild-1');
  await waitFor(() =>
    expect(window.location.hash).toBe('#/servers/guild-1/saved'),
  );
  expect(
    await screen.findByRole('heading', { name: 'Saved in Test Server' }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'Overview' }));
  expect(select).toHaveValue('');
  await user.selectOptions(select, 'guild-2');
  await waitFor(() =>
    expect(window.location.hash).toBe('#/servers/guild-2/saved'),
  );
});

test('preserves a management page when switching to another manager server', async () => {
  const guilds = [
    { id: 'one', name: 'One', icon: null, botPresent: true, canManage: true },
    { id: 'two', name: 'Two', icon: null, botPresent: true, canManage: true },
  ];
  const user = userEvent.setup();
  render(
    <ServerSwitcher guilds={guilds} guild={guilds[0]} serverPage="commands" />,
  );
  await user.selectOptions(screen.getByLabelText('Switch server'), 'two');
  expect(window.location.hash).toBe('#/servers/two/commands');
});

test('shows disabled states when servers are unavailable or none are shared', () => {
  const { rerender } = render(<ServerSwitcher />);
  const select = screen.getByLabelText('Switch server');
  expect(select).toBeDisabled();
  expect(
    within(select).getByRole('option', { name: 'Servers unavailable' }),
  ).toBeInTheDocument();
  rerender(
    <ServerSwitcher
      guilds={[
        {
          id: 'absent',
          name: 'Absent',
          icon: null,
          botPresent: false,
          canManage: true,
        },
      ]}
    />,
  );
  expect(select).toBeDisabled();
  expect(
    within(select).getByRole('option', { name: 'No shared servers' }),
  ).toBeInTheDocument();
});
