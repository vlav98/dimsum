import { useState } from 'react';
import type { Guild } from '../../lib/api';
import type { DashboardData } from '../../types/dashboard';
import ContentCard from '../../components/common/ContentCard/ContentCard';
import Feedback from '../../components/common/Feedback/Feedback';
import LoadState from '../../components/common/LoadState/LoadState';
import CommandThemeTabs from '../../features/commands/components/CommandThemeTabs/CommandThemeTabs';
import CommandCatalog from '../../features/commands/components/CommandCatalog/CommandCatalog';
import DailyPostSettings from '../../features/schedules/components/DailyPostSettings/DailyPostSettings';
import ArtChallenges from '../../features/drawing-challenges/components/ArtChallenges/ArtChallenges';
import ReactionRoles from '../../features/reaction-roles/components/ReactionRoles/ReactionRoles';
import WritingChannelSettings from '../../features/community-writing/components/WritingChannelSettings/WritingChannelSettings';
import { useCommandSettings } from '../../features/commands/hooks/useCommandSettings';
import { useReactionRoleEditor } from '../../features/reaction-roles/hooks/useReactionRoleEditor';
import { useWritingChannel } from '../../features/community-writing/hooks/useWritingChannel';
import './Commands.css';

export default function Commands({
  guild,
  commands,
}: {
  guild: Guild;
  commands: DashboardData['commands'];
}) {
  const categories = [
    ...new Set(commands.map((command) => command.category ?? 'Utilities')),
  ];
  const [category, setCategory] = useState(categories[0] ?? '');
  const activeCategory = categories.includes(category)
    ? category
    : (categories[0] ?? '');
  const activeCommands = commands.filter(
    (command) => (command.category ?? 'Utilities') === activeCategory,
  );
  const hasCommand = (name: string) =>
    activeCommands.some((command) => (command.id ?? command.name) === name);
  const settings = useCommandSettings(guild.id);
  const editor = useReactionRoleEditor(settings);
  const writing = useWritingChannel(settings);
  const { details, error } = settings;

  if (!details)
    return (
      <ContentCard>
        <Feedback error={error} />
        <LoadState
          error={error}
          label="Loading command settings…"
          onRetry={settings.refresh}
        />
      </ContentCard>
    );
  return (
    <div className="command-settings">
      <CommandThemeTabs
        categories={categories}
        category={activeCategory}
        onChange={setCategory}
      />
      <div
        className="command-theme-panel"
        role="tabpanel"
        id="command-theme-panel"
        aria-labelledby={`theme-${categories.indexOf(activeCategory)}`}
      >
        <Feedback error={error} />
        <div className="feature-grid">
          {hasCommand('art-draw-palette-challenge') && (
            <ArtChallenges guildId={guild.id} />
          )}
          {hasCommand('community-write-daily') && (
            <DailyPostSettings
              guildId={guild.id}
              channels={details.writing.channels}
            />
          )}
          {(hasCommand('community-write-group-prompt') ||
            hasCommand('admin-config-writing-channel')) && (
            <WritingChannelSettings
              settings={details.writing}
              model={writing}
            />
          )}
          {hasCommand('admin-config-reactionroles') && (
            <ReactionRoles details={details} editor={editor} />
          )}
        </div>
        <hr className="command-section-divider" />
        <CommandCatalog category={activeCategory} commands={activeCommands} />
      </div>
    </div>
  );
}
