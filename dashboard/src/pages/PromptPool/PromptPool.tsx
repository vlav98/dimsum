import Heading from '../../components/common/Heading/Heading';
import type { Guild } from '../../lib/api';
import ContentCard from '../../components/common/ContentCard/ContentCard';
import Feedback from '../../components/common/Feedback/Feedback';
import LoadState from '../../components/common/LoadState/LoadState';
import Select from '../../components/common/Select/Select';
import Button from '../../components/common/Button/Button';
import PoolEntryForm from '../../features/prompt-pools/components/PoolEntryForm';
import PoolEntryRow from '../../features/prompt-pools/components/PoolEntryRow';
import { usePromptPool } from '../../features/prompt-pools/hooks/usePromptPool';
import './PromptPool.css';

export default function PromptPool({ guild }: { guild: Guild }) {
  const model = usePromptPool(guild.id);
  return (
    <ContentCard>
      <Heading level={2}>Custom prompt pools</Heading>
      <p>
        Entries are used as written and are not translated; add English or
        French text for your community.
      </p>
      <p>
        Applies to writing tags, twists, unfiltered ideas, and OC sheet
        personality traits, including community and scheduled prompts. Filtered
        ideas use built-ins. Empty or undersized pools fall back to built-ins.
      </p>
      <Feedback error={model.error} />
      {model.loading ? (
        <LoadState label="Loading prompt pool…" onRetry={model.refresh} />
      ) : !model.loaded ? (
        <Button onClick={model.refresh}>Retry</Button>
      ) : (
        <>
          <label className="field-label" htmlFor="pool-mode">
            Generator pool
          </label>
          <Select
            id="pool-mode"
            wrapperClassName="pool-mode"
            disabled={model.busy}
            value={model.mode}
            onChange={(event) =>
              void model.saveMode(
                event.target.value === 'custom_only'
                  ? 'custom_only'
                  : 'builtin_custom',
              )
            }
          >
            <option value="builtin_custom">Built-in + custom</option>
            <option value="custom_only">Custom only (with fallback)</option>
          </Select>
          <Heading level={3}>Add an entry</Heading>
          <PoolEntryForm
            busy={model.busy}
            onSave={(entry) => model.save(entry)}
          />
          <Heading level={3}>Entries</Heading>
          {model.entries.length ? (
            <ul className="pool-entries">
              {model.entries.map((entry) => (
                <PoolEntryRow
                  key={entry.id}
                  entry={entry}
                  busy={model.busy}
                  onSave={(draft) => model.save(draft, entry.id)}
                  onDelete={() => void model.remove(entry)}
                />
              ))}
            </ul>
          ) : (
            <p>No custom entries yet.</p>
          )}
        </>
      )}
    </ContentCard>
  );
}
