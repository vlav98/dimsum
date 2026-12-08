import type { ReactNode } from 'react';
import Button from '../Button/Button';
import Heading from '../Heading/Heading';

export default function PageHeading({
  eyebrow,
  title,
  description,
  onRefresh,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  onRefresh: () => void;
}) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <Heading level={1}>{title}</Heading>
        {description && <p className="intro">{description}</p>}
      </div>
      <Button onClick={onRefresh}>Refresh</Button>
    </div>
  );
}
