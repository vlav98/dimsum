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

test('drawing controls use stable IDs with English paths and localized descriptions', async () => {
  mockDashboard();
  const original = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation(async (input, init) => {
    if (String(input) !== '/api/commands') return original(input, init);
    const response = await original(input, init);
    const commands = (await response.json()) as Array<{
      name: string;
      id?: string;
    }>;
    return jsonResponse(
      commands.map((command) =>
        command.name === 'art-draw-palette-challenge'
          ? {
              ...command,
              id: command.name,
              name: 'art draw palettechallenge',
              description: 'Lancez un défi de dessin chronométré dans un fil',
            }
          : command,
      ),
    );
  });
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('tab', { name: 'antiArtBlock' }));
  expect(screen.getByText('/art draw palettechallenge')).toBeInTheDocument();
  expect(
    screen.getByText('Lancez un défi de dessin chronométré dans un fil'),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Drawing challenges' }),
  ).toBeInTheDocument();
});
