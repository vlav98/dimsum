import { expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PageHeading from './PageHeading';

test('renders the page title and optional description and refreshes on click', async () => {
  const onRefresh = vi.fn();
  render(
    <PageHeading
      eyebrow="SERVER MANAGEMENT"
      title="My servers"
      description="Choose a server."
      onRefresh={onRefresh}
    />,
  );
  expect(
    screen.getByRole('heading', { level: 1, name: 'My servers' }),
  ).toBeVisible();
  expect(screen.getByText('Choose a server.')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Refresh' }));
  expect(onRefresh).toHaveBeenCalledOnce();
});
