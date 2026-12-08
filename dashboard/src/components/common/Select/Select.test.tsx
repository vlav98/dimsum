import { createRef } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Select from './Select';

afterEach(cleanup);

test('preserves native labels, values, events, disabled state and refs', async () => {
  const onChange = vi.fn();
  const ref = createRef<HTMLSelectElement>();
  const user = userEvent.setup();
  const { rerender } = render(
    <>
      <label htmlFor="choice">Choice</label>
      <Select
        id="choice"
        name="choice"
        defaultValue="one"
        required
        ref={ref}
        onChange={onChange}
      >
        <option value="one">One</option>
        <option value="two">Two</option>
      </Select>
    </>,
  );
  const select = screen.getByRole('combobox', { name: 'Choice' });
  expect(ref.current).toBe(select);
  expect(select).toHaveAttribute('name', 'choice');
  expect(select).toBeRequired();
  await user.selectOptions(select, 'two');
  expect(select).toHaveValue('two');
  expect(onChange).toHaveBeenCalledOnce();
  rerender(
    <Select aria-label="Choice" disabled>
      <option>One</option>
    </Select>,
  );
  expect(screen.getByRole('combobox', { name: 'Choice' })).toBeDisabled();
});
