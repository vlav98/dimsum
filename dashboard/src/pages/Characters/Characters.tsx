import Heading from '../../components/common/Heading/Heading';
import ContentCard from '../../components/common/ContentCard/ContentCard';
import Button from '../../components/common/Button/Button';
import Feedback from '../../components/common/Feedback/Feedback';
import LoadState from '../../components/common/LoadState/LoadState';
import CharacterCard from '../../features/characters/components/CharacterCard';
import { useCharacters } from '../../features/characters/hooks/useCharacters';
import './Characters.css';

export default function Characters() {
  const model = useCharacters();
  return (
    <ContentCard>
      <Heading level={1}>My characters</Heading>
      <p>
        Your generated and adopted characters, including those saved in DMs.
        Notes are private to you.
      </p>
      <Feedback error={model.error} notice="" />
      {model.loading ? (
        <LoadState label="Loading characters…" onRetry={model.refresh} />
      ) : model.characters.length ? (
        <div className="character-grid">
          {model.characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              busy={!!model.busy}
              onSave={(notes) => model.saveNotes(character, notes)}
              onDelete={() => void model.remove(character)}
            />
          ))}
        </div>
      ) : !model.error ? (
        <p>No saved characters yet.</p>
      ) : null}
      {!model.loading && model.error && (
        <Button onClick={model.refresh}>Retry</Button>
      )}
    </ContentCard>
  );
}
