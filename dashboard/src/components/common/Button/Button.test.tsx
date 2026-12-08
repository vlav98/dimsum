import { createRef } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from './Button';

afterEach(cleanup);

test('applies variants and preserves native button and form behavior', async () => {
  const submit = vi.fn((event) => event.preventDefault());
  const click = vi.fn();
  const ref = createRef<HTMLButtonElement>();
  const user = userEvent.setup();
  render(
    <form onSubmit={submit}>
      <Button ref={ref} onClick={click}>
        Action
      </Button>
      <Button variant="primary" type="submit">
        Save
      </Button>
      <Button variant="outline" disabled onClick={click}>
        Cancel
      </Button>
    </form>,
  );
  const action = screen.getByRole('button', { name: 'Action' });
  expect(ref.current).toBe(action);
  expect(action).toHaveClass('secondary-button');
  expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
    'primary-button',
  );
  const cancel = screen.getByRole('button', { name: 'Cancel' });
  expect(cancel).toHaveClass('outline-button');
  expect(cancel).toBeDisabled();
  await user.click(action);
  await user.click(cancel);
  expect(click).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(submit).toHaveBeenCalledOnce();
});
