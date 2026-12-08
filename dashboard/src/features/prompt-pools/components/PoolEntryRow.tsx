import { useState } from 'react';
import Button from '../../../components/common/Button/Button';
import PoolEntryForm from './PoolEntryForm';
import { poolLabels, type PoolDraft, type PoolEntry } from '../types';
import './PoolEntryRow.css';

export default function PoolEntryRow({
  entry,
  busy,
  onSave,
  onDelete,
}: {
  entry: PoolEntry;
  busy: boolean;
  onSave: (draft: PoolDraft) => Promise<boolean>;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  if (editing)
    return (
      <li>
        <PoolEntryForm
          entry={entry}
          busy={busy}
          onCancel={() => setEditing(false)}
          onSave={async (draft) => {
            const saved = await onSave(draft);
            if (saved) setEditing(false);
            return saved;
          }}
        />
      </li>
    );
  return (
    <li className="pool-entry">
      <strong>
        {poolLabels[entry.kind]} · {entry.enabled ? 'Enabled' : 'Disabled'}
      </strong>
      <p>{entry.content}</p>
      <div className="inline-form">
        <Button disabled={busy} onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => void onSave({ ...entry, enabled: !entry.enabled })}
        >
          {entry.enabled ? 'Disable' : 'Enable'}
        </Button>
        <Button disabled={busy} variant="danger" onClick={onDelete}>
          Delete
        </Button>
      </div>
    </li>
  );
}
