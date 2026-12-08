import TextInput from '../../../components/common/TextInput/TextInput';
import Heading from '../../../components/common/Heading/Heading';
import { useState } from 'react';
import type { SavedPrompt } from '../../../lib/api';
import Button from '../../../components/common/Button/Button';
import './CharacterCard.css';

function colorsFromSheet(
  content: string,
): { label: string; colors: string[] }[] {
  return content.split(/\n\s*\n/).flatMap((field) => {
    const match = field.match(
      /^(Hair|Eyes|Cheveux|Yeux):\s*(?:Color|Couleur):\s*([^\n]+)/i,
    );
    const colors = match?.[2].match(/#[0-9a-f]{6}\b/gi) ?? [];
    return match && colors.length ? [{ label: match[1], colors }] : [];
  });
}

export default function CharacterCard({
  character,
  busy,
  onSave,
  onDelete,
}: {
  character: SavedPrompt;
  busy: boolean;
  onSave: (notes: string) => Promise<boolean>;
  onDelete: () => void;
}) {
  const [notes, setNotes] = useState(character.notes ?? '');
  const [copyMessage, setCopyMessage] = useState('');
  const name =
    character.content.match(/(?:^|\n)(?:Name|Nom):\s*([^\n]+)/)?.[1]?.trim() ||
    'Character';

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        [character.content, notes ? `Notes:\n${notes}` : '']
          .filter(Boolean)
          .join('\n\n'),
      );
      setCopyMessage('Copied.');
    } catch {
      setCopyMessage('Could not copy the sheet.');
    }
  }

  return (
    <article className="character-card">
      <Heading level={2}>{name}</Heading>
      <p>
        {character.guildName ?? 'Direct message'} ·{' '}
        {new Date(character.createdAt).toLocaleDateString()}
      </p>
      <pre>{character.content}</pre>
      {colorsFromSheet(character.content).map(({ label, colors }) => (
        <div className="character-colors" key={label}>
          <strong>{label}:</strong>
          {colors.map((color, index) => (
            <span className="character-color" key={`${color}-${index}`}>
              <span
                className="character-swatch"
                style={{ backgroundColor: color }}
              />
              {color}
            </span>
          ))}
        </div>
      ))}
      <label htmlFor={`notes-${character.id}`}>Character notes</label>
      <TextInput
        multiline
        id={`notes-${character.id}`}
        maxLength={4000}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />
      <div className="inline-form">
        <Button
          disabled={busy || notes === (character.notes ?? '')}
          onClick={() => void onSave(notes)}
        >
          Save notes
        </Button>
        <Button variant="outline" disabled={busy} onClick={() => void copy()}>
          Copy sheet
        </Button>
        <Button variant="danger" disabled={busy} onClick={onDelete}>
          Delete
        </Button>
      </div>
      <span role="status">{copyMessage}</span>
    </article>
  );
}
