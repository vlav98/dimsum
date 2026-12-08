import TextInput from '../../../../components/common/TextInput/TextInput';
import { useState } from 'react';
import Button from '../../../../components/common/Button/Button';
import type { ArtChallenge } from '../../hooks/useArtChallenges';

function localDateTime(timestamp: number) {
  const date = new Date(timestamp);
  return new Date(timestamp - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export default function DeadlineEditor({
  challenge,
  busy,
  onSave,
  onClose,
}: {
  challenge: ArtChallenge;
  busy: boolean;
  onSave: (id: string, hideAt: number, endAt: number) => Promise<void>;
  onClose: () => void;
}) {
  const [hide, setHide] = useState(localDateTime(challenge.hideAt));
  const [end, setEnd] = useState(localDateTime(challenge.endAt));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSave(
          challenge.threadId,
          challenge.hidden || hide === localDateTime(challenge.hideAt)
            ? challenge.hideAt
            : new Date(hide).getTime(),
          end === localDateTime(challenge.endAt)
            ? challenge.endAt
            : new Date(end).getTime(),
        );
      }}
    >
      {!challenge.hidden && (
        <label>
          Reference hiding time
          <TextInput
            type="datetime-local"
            required
            value={hide}
            onChange={(event) => setHide(event.target.value)}
          />
        </label>
      )}
      <label>
        Submission deadline
        <TextInput
          type="datetime-local"
          required
          value={end}
          onChange={(event) => setEnd(event.target.value)}
        />
      </label>
      <Button type="submit" disabled={busy}>
        Save deadlines
      </Button>
      <Button variant="outline" disabled={busy} onClick={onClose}>
        Cancel editing
      </Button>
    </form>
  );
}
