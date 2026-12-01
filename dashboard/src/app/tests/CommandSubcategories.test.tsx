import { expect, test } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { mockDashboard } from '../../test/dashboard/mockDashboard';
import { setupDashboardTests } from '../../test/dashboard/setup';

setupDashboardTests();

function expectSubcategories(container: HTMLElement) {
  for (const [heading, command] of [
    ['Writing', '/art-write-prompt'],
    ['Visual art', '/art-draw-palette'],
    ['Both', '/art-both-ocgen'],
  ]) {
    const section = within(container).getByRole('heading', {
      name: heading,
    }).parentElement!;
    expect(within(section).getByText(command)).toBeInTheDocument();
  }
}

test('overview groups antiArtBlock commands by creative medium', async () => {
  mockDashboard();
  render(<App />);
  const heading = await screen.findByRole('heading', { name: 'antiArtBlock' });
  expectSubcategories(heading.parentElement!);
});

test('server catalog groups commands without hiding drawing challenge settings', async () => {
  mockDashboard();
  window.location.hash = '#/servers/guild-1/commands';
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('tab', { name: 'antiArtBlock' }));
  const panel = await screen.findByRole('tabpanel');
  expectSubcategories(panel);
  expect(
    within(panel).getByRole('heading', { name: 'Drawing challenges' }),
  ).toBeInTheDocument();
});
