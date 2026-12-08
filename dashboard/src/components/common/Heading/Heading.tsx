import type { ComponentProps } from 'react';

type Props = ComponentProps<'h1'> & { level: 1 | 2 | 3 | 4 | 5 };

export default function Heading({ level, ...props }: Props) {
  const Tag = `h${level}` as const;
  return <Tag {...props} />;
}
