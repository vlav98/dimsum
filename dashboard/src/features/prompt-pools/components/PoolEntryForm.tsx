import TextInput from '../../../components/common/TextInput/TextInput';
import { useState, type FormEvent } from 'react';
import Select from '../../../components/common/Select/Select';
import Button from '../../../components/common/Button/Button';
import './PoolEntryForm.css';
import {
  poolKinds,
  poolLabels,
  type PoolDraft,
  type PoolEntry,
  type PoolKind,
} from '../types';

export default function PoolEntryForm({
  entry,
  busy,
  onSave,
  onCancel,
}: {
  entry?: PoolEntry;
  busy: boolean;
  onSave: (draft: PoolDraft) => Promise<boolean>;
  onCancel?: () => void;
}) {
  const [kind, setKind] = useState<PoolKind>(entry?.kind ?? 'tag');
  const [content, setContent] = useState(entry?.content ?? '');
  const [enabled, setEnabled] = useState(entry?.enabled ?? true);
  const id = entry?.id ?? 'new';
  const limit = kind === 'tag' || kind === 'personality' ? 100 : 1000;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if ((await onSave({ kind, content, enabled })) && !entry) setContent('');
  }
  return (
    <form className="pool-form" onSubmit={(event) => void submit(event)}>
      <label htmlFor={`pool-kind-${id}`}>Category</label>
      <Select
        id={`pool-kind-${id}`}
        value={kind}
        disabled={busy}
        onChange={(event) => {
          const selected = poolKinds.find(
            (item) => item === event.target.value,
          );
          if (selected) setKind(selected);
        }}
      >
        {poolKinds.map((item) => (
          <option key={item} value={item}>
            {poolLabels[item]}
          </option>
        ))}
      </Select>
      <label htmlFor={`pool-content-${id}`}>
        Entry text (max {limit} characters)
      </label>
      {limit === 100 ? (
        <TextInput
          id={`pool-content-${id}`}
          value={content}
          maxLength={limit}
          required
          disabled={busy}
          onChange={(event) => setContent(event.target.value)}
        />
      ) : (
        <TextInput
          multiline
          id={`pool-content-${id}`}
          value={content}
          maxLength={limit}
          required
          disabled={busy}
          onChange={(event) => setContent(event.target.value)}
        />
      )}
      <label>
        <input
          type="checkbox"
          checked={enabled}
          disabled={busy}
          onChange={(event) => setEnabled(event.target.checked)}
        />{' '}
        Enabled
      </label>
      <div className="inline-form">
        <Button type="submit" disabled={busy || !content.trim()}>
          {entry ? 'Save entry' : 'Add entry'}
        </Button>
        {onCancel && (
          <Button variant="outline" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
