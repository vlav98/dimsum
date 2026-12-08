import { useState } from 'react';
import PoolEntryForm from './PoolEntryForm';
import { poolLabels, type PoolDraft, type PoolEntry } from './types';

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
        <button disabled={busy} onClick={() => setEditing(true)}>
          Edit
        </button>
        <button
          disabled={busy}
          onClick={() => void onSave({ ...entry, enabled: !entry.enabled })}
        >
          {entry.enabled ? 'Disable' : 'Enable'}
        </button>
        <button
          disabled={busy}
          className="text-button danger-button"
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
