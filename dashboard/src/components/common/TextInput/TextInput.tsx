import type { ComponentProps } from 'react';

type Props =
  | (ComponentProps<'input'> & { multiline?: false })
  | (ComponentProps<'textarea'> & { multiline: true });

export default function TextInput(props: Props) {
  if (props.multiline) {
    const { multiline, className, ...rest } = props;
    void multiline;
    return (
      <textarea
        {...rest}
        className={['text-input', className].filter(Boolean).join(' ')}
      />
    );
  }
  const { multiline, className, ...rest } = props;
  void multiline;
  return (
    <input
      {...rest}
      className={['text-input', className].filter(Boolean).join(' ')}
    />
  );
}
