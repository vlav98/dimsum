import { expect, test } from 'vitest';
import { render, screen, within } from '@testing-library/react';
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
