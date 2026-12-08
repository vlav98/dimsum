import { useState } from 'react';
import Button from '../../../../components/common/Button/Button';
import type { ArtChallenge } from '../../hooks/useArtChallenges';
import DeadlineEditor from './DeadlineEditor';
import ParticipantCount from './ParticipantCount';

export default function ChallengeRow({
  guildId,
  challenge,
  busy,
  onAction,
  onEdit,
}: {
  guildId: string;
  challenge: ArtChallenge;
  busy: boolean;
  onAction: (id: string, action: 'hide' | 'end') => Promise<void>;
  onEdit: (id: string, hideAt: number, endAt: number) => Promise<void>;
}) {
  const [confirmation, setConfirmation] = useState<'hide' | 'end' | null>(null);
  const [editing, setEditing] = useState(false);
  return (
    <li>
      <a
        href={`https://discord.com/channels/${guildId}/${challenge.threadId}`}
        target="_blank"
        rel="noreferrer"
      >
        Open challenge thread
      </a>
      <p>
        {challenge.hidden
          ? 'Reference hidden'
          : `Reference hides: ${new Date(challenge.hideAt).toLocaleString()}`}
      </p>
      <p>Deadline: {new Date(challenge.endAt).toLocaleString()}</p>
      <ParticipantCount guildId={guildId} threadId={challenge.threadId} />
      {editing ? (
        <DeadlineEditor
          challenge={challenge}
          busy={busy}
          onSave={onEdit}
          onClose={() => setEditing(false)}
        />
      ) : (
        <Button disabled={busy} onClick={() => setEditing(true)}>
          Edit deadlines
        </Button>
      )}
      <div className="art-challenge-actions">
        {!challenge.hidden && (
          <Button
            type="button"
            disabled={busy}
            onClick={() => setConfirmation('hide')}
          >
            Hide reference early
          </Button>
        )}
        <Button
          type="button"
          disabled={busy}
          onClick={() => setConfirmation('end')}
        >
          End challenge early
        </Button>
      </div>
      {confirmation && (
        <div>
          <p>
            {confirmation === 'hide'
              ? 'Hide this reference now?'
              : 'End this challenge now?'}
          </p>
          <Button
            type="button"
            disabled={busy}
            onClick={() => {
              void onAction(challenge.threadId, confirmation);
              setConfirmation(null);
            }}
          >
            Confirm
          </Button>{' '}
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => setConfirmation(null)}
          >
            Cancel
          </Button>
        </div>
      )}
    </li>
  );
}
