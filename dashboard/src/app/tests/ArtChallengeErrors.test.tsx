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

test('a failed deadline edit retains the draft and allows cancellation', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation((input, init) =>
    String(input).endsWith('/deadlines')
      ? Promise.resolve(jsonResponse({ error: 'Deadline rejected.' }, 400))
      : original(input, init),
  );
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('tab', { name: 'antiArtBlock' }));
  await user.click(
    await screen.findByRole('button', { name: 'Edit deadlines' }),
  );
  const deadline = screen.getByLabelText('Submission deadline');
  await user.clear(deadline);
  await user.type(deadline, '2035-01-01T12:00');
  await user.click(screen.getByRole('button', { name: 'Save deadlines' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Deadline rejected.',
  );
  expect(deadline).toHaveValue('2035-01-01T12:00');
  expect(
    screen.queryByText('Challenge deadlines updated.'),
  ).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Cancel editing' }));
  expect(
    screen.queryByLabelText('Submission deadline'),
  ).not.toBeInTheDocument();
});

test('a failed challenge action is shown without claiming success', async () => {
  mockDashboard();
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('tab', { name: 'antiArtBlock' }));
  await screen.findByRole('button', { name: 'Hide reference early' });
  const original = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation((input, init) =>
    init?.method === 'POST'
      ? Promise.resolve(
          jsonResponse({ error: 'Could not hide reference' }, 502),
        )
      : original(input, init),
  );
  await user.click(
    screen.getByRole('button', { name: 'Hide reference early' }),
  );
  await user.click(screen.getByRole('button', { name: 'Confirm' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not hide reference',
  );
  expect(screen.queryByText('Reference hidden.')).not.toBeInTheDocument();
});
