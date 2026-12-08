import Button from '../../../../components/common/Button/Button';

type Props = {
  page: number;
  pages: number;
  label: string;
  previousLabel: string;
  nextLabel: string;
  onChange: (page: number) => void;
};

export default function ChallengePagination({
  page,
  pages,
  label,
  previousLabel,
  nextLabel,
  onChange,
}: Props) {
  if (pages <= 1) return null;
  return (
    <div className="art-challenge-actions" aria-label={label}>
      <Button
        variant="outline"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
      >
        {previousLabel}
      </Button>
      <span>
        Page {page + 1} of {pages}
      </span>
      <Button
        variant="outline"
        disabled={page + 1 === pages}
        onClick={() => onChange(page + 1)}
      >
        {nextLabel}
      </Button>
    </div>
  );
}
