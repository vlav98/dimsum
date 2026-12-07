import { expect, test } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CommandSections from './CommandSections';

test('keeps new unclassified commands visible alongside subcategories', () => {
  render(
    <CommandSections
      commands={[
        { name: 'prompt', description: 'Writing', subcategory: 'Writing' },
        { name: 'new-command', description: 'New command' },
      ]}
    />,
  );
  const other = screen.getByRole('heading', { name: 'Other' }).parentElement!;
  expect(within(other).getByText('/new-command')).toBeInTheDocument();
});

test('keeps a plain list for categories without subcategories', () => {
  render(
    <CommandSections commands={[{ name: 'help', description: 'Help' }]} />,
  );
  expect(screen.getByText('/help')).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

test('shows art command groups in independently collapsible panels', async () => {
  const user = userEvent.setup();
  render(
    <CommandSections
      commands={[
        {
          id: 'art-write-prompt',
          name: 'art write idea',
          description: 'A story starter',
          subcategory: 'write',
        },
        {
          id: 'art-draw-palette',
          name: 'art draw palette',
          description: 'A color palette',
          subcategory: 'draw',
        },
      ]}
    />,
  );

  const writePanel = screen.getByText('/art write').closest('details')!;
  const drawPanel = screen.getByText('/art draw').closest('details')!;
  expect(writePanel).toHaveAttribute('open');
  expect(drawPanel).toHaveAttribute('open');

  await user.click(screen.getByText('/art write'));
  expect(writePanel).not.toHaveAttribute('open');
  expect(drawPanel).toHaveAttribute('open');
  expect(within(drawPanel).getByText('/art draw palette')).toBeInTheDocument();
});
