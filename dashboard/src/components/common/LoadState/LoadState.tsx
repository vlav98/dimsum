import Button from '../Button/Button';

export default function LoadState({
  error,
  label,
  onRetry,
}: {
  error?: string;
  label: string;
  onRetry: () => void;
}) {
  return error ? (
    <Button onClick={onRetry}>Try again</Button>
  ) : (
    <p role="status">{label}</p>
  );
}
