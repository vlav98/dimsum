import { NavArrowDown } from 'iconoir-react';
import type { ComponentProps } from 'react';
import './Select.css';

type Props = ComponentProps<'select'> & {
  wrapperClassName?: string;
};

export default function Select({
  className,
  wrapperClassName,
  ...props
}: Props) {
  return (
    <div
      className={['select-control', wrapperClassName].filter(Boolean).join(' ')}
    >
      <select
        {...props}
        className={['text-input', 'select-control-input', className]
          .filter(Boolean)
          .join(' ')}
      />
      <NavArrowDown
        className="select-control-arrow"
        aria-hidden="true"
        focusable="false"
      />
    </div>
  );
}
