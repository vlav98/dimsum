import { createRef } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TextInput from './TextInput';

afterEach(cleanup);

test('supports native short and long inputs, labels, refs and events', async () => {
  const shortRef = createRef<HTMLInputElement>();
  const longRef = createRef<HTMLTextAreaElement>();
  const onChange = vi.fn();
  render(
    <>
      <label htmlFor="short">Short</label>
      <TextInput
        id="short"
        ref={shortRef}
        className="extra"
        required
        onChange={onChange}
      />
      <label htmlFor="long">Long</label>
      <TextInput
        multiline
        id="long"
        ref={longRef}
        defaultValue="Notes"
        disabled
      />
    </>,
  );
  const short = screen.getByRole('textbox', { name: 'Short' });
  const long = screen.getByRole('textbox', { name: 'Long' });
  expect(shortRef.current).toBe(short);
  expect(short).toHaveClass('text-input', 'extra');
  expect(short).toBeRequired();
  await userEvent.type(short, 'a');
  expect(onChange).toHaveBeenCalledOnce();
  expect(longRef.current).toBe(long);
  expect(long.tagName).toBe('TEXTAREA');
  expect(long).toHaveValue('Notes');
  expect(long).toBeDisabled();
});
