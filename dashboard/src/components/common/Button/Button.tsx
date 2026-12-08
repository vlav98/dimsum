import type { ComponentProps } from 'react';

type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'text' | 'danger' | 'unstyled';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'primary-button',
  secondary: 'secondary-button',
  outline: 'outline-button',
  text: 'text-button',
  danger: 'text-button danger-button',
  unstyled: '',
};

type Props = ComponentProps<'button'> & {
  variant?: ButtonVariant;
};

export default function Button({
  variant = 'secondary',
  type = 'button',
  className,
  ...props
}: Props) {
  return (
    <button
      {...props}
      type={type}
      className={[variantClasses[variant], className].filter(Boolean).join(' ')}
    />
  );
}
