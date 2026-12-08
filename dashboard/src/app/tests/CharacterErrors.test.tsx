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

test('character library retries a failed load', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  let fail = true;
  vi.mocked(fetch).mockImplementation((input, init) => {
    if (input === '/api/me/saved-prompts' && fail) {
      fail = false;
      return Promise.resolve(
        jsonResponse({ error: 'Library unavailable.' }, 503),
      );
    }
    return original(input, init);
  });
  window.location.hash = '#/characters';
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Library unavailable.',
  );
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('My saved OC')).toBeVisible();
});

test('cancelled or failed changes keep the character and unsaved notes', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation((input, init) =>
    init?.method === 'DELETE' || init?.method === 'PUT'
      ? Promise.resolve(
          jsonResponse({ error: 'Could not update character.' }, 403),
        )
      : original(input, init),
  );
  window.location.hash = '#/characters';
  const user = userEvent.setup();
  render(<App />);
  const card = await screen.findByRole('article');
  vi.mocked(window.confirm).mockReturnValueOnce(false);
  await user.click(within(card).getByRole('button', { name: 'Delete' }));
  expect(fetch).not.toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ method: 'DELETE' }),
  );
  await user.click(within(card).getByRole('button', { name: 'Delete' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not update character.',
  );
  await user.type(within(card).getByLabelText('Character notes'), 'Draft');
  await user.click(within(card).getByRole('button', { name: 'Save notes' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not update character.',
  );
  expect(within(card).getByLabelText('Character notes')).toHaveValue('Draft');
  expect(within(card).getByText('My saved OC')).toBeVisible();
});

test('clipboard failures are reported without deleting the character', async () => {
  mockDashboard();
  window.location.hash = '#/characters';
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(
    new Error('Denied'),
  );
  render(<App />);
  const card = await screen.findByRole('article');
  await user.click(within(card).getByRole('button', { name: 'Copy sheet' }));
  expect(await within(card).findByRole('status')).toHaveTextContent(
    'Could not copy the sheet.',
  );
  expect(within(card).getByText('My saved OC')).toBeVisible();
});
