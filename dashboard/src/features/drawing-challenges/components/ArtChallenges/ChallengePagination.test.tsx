import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ChallengePagination from './ChallengePagination';

afterEach(cleanup);

test('hides single-page navigation and respects page boundaries', async () => {
  const onChange = vi.fn();
  const props = {
    label: 'History pages',
    previousLabel: 'Previous history page',
    nextLabel: 'Next history page',
    onChange,
  };
  const { rerender } = render(
    <ChallengePagination {...props} page={0} pages={1} />,
  );
  expect(screen.queryByText('Page 1 of 1')).not.toBeInTheDocument();
  rerender(<ChallengePagination {...props} page={0} pages={2} />);
  expect(
    screen.getByRole('button', { name: props.previousLabel }),
  ).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: props.nextLabel }));
  expect(onChange).toHaveBeenCalledWith(1);
  rerender(<ChallengePagination {...props} page={1} pages={2} />);
  expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: props.nextLabel })).toBeDisabled();
  await userEvent.click(
    screen.getByRole('button', { name: props.previousLabel }),
  );
  expect(onChange).toHaveBeenLastCalledWith(0);
});
