import { expect, test, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import {
  jsonResponse,
  mockDashboard,
} from '../../test/dashboard/mockDashboard';
import { setupDashboardTests } from '../../test/dashboard/setup';

setupDashboardTests();

test('shows saved characters, swatches, and saves personal notes', async () => {
  mockDashboard();
  const originalFetch = vi.mocked(fetch).getMockImplementation()!;
  const character = {
    id: 'user:oc',
    kind: 'oc',
    displayName: 'Test User',
    guildId: null,
    guildName: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    content:
      'Original character sheet\n\nName: Ada\n\nHair: Color: #AABBCC\nLength: SHORT\n\nEyes: Color: #123456 & #654321',
  };
  vi.mocked(fetch).mockImplementation(async (input, init) => {
    if (input === '/api/me/saved-prompts' && !init?.method)
      return jsonResponse([
        character,
        { ...character, id: 'prompt', kind: 'prompt' },
      ]);
    if (input === '/api/me/characters/user%3Aoc/notes')
      return jsonResponse({ ...character, notes: 'An inventor' });
    return originalFetch(input, init);
  });
  window.location.hash = '#/characters';
  const user = userEvent.setup();
  render(<App />);
  const card = await screen.findByRole('article');
  expect(
    within(card).getByRole('heading', { name: 'Ada' }),
  ).toBeInTheDocument();
  expect(within(card).getByText('#AABBCC')).toBeInTheDocument();
  expect(within(card).getByText('#123456')).toBeInTheDocument();
  expect(within(card).getByText('#654321')).toBeInTheDocument();
  await user.type(
    within(card).getByLabelText('Character notes'),
    'An inventor',
  );
  await user.click(within(card).getByRole('button', { name: 'Save notes' }));
  expect(fetch).toHaveBeenCalledWith(
    '/api/me/characters/user%3Aoc/notes',
    expect.objectContaining({
      method: 'PUT',
      body: JSON.stringify({ notes: 'An inventor' }),
    }),
  );
});

test('copies and deletes a character from the personal library', async () => {
  mockDashboard();
  window.location.hash = '#/characters';
  const user = userEvent.setup();
  render(<App />);
  const card = await screen.findByRole('article');
  await user.click(within(card).getByRole('button', { name: 'Copy sheet' }));
  expect(await navigator.clipboard.readText()).toBe('My saved OC');
  await user.click(within(card).getByRole('button', { name: 'Delete' }));
  await waitFor(() =>
    expect(screen.queryByRole('article')).not.toBeInTheDocument(),
  );
  expect(fetch).toHaveBeenCalledWith(
    '/api/me/saved-prompts/user-1%3Aoc',
    expect.objectContaining({ method: 'DELETE' }),
  );
});
