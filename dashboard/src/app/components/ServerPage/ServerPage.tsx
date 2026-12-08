import Heading from '../../../components/common/Heading/Heading';
import type { Guild } from '../../../lib/api';
import type { DashboardData } from '../../../types/dashboard';
import BotSettings from '../../../pages/BotSettings/BotSettings';
import Commands from '../../../pages/Commands/Commands';
import SavedPrompts from '../../../pages/SavedPrompts/SavedPrompts';
import PromptPool from '../../../pages/PromptPool/PromptPool';

export default function ServerPage({
  guild,
  page,
  commands,
}: {
  guild: Guild;
  page: string;
  commands: DashboardData['commands'];
}) {
  return (
    <>
      <div className="page-heading">
        <Heading level={1}>{guild.name}</Heading>
      </div>
      {page === 'saved' ? (
        <SavedPrompts key={guild.id} guild={guild} />
      ) : !guild.canManage ? (
        <p role="alert">
          Manage Server permission is required to change these settings.
        </p>
      ) : page === 'commands' ? (
        <Commands
          key={`${guild.id}-commands`}
          guild={guild}
          commands={commands}
        />
      ) : page === 'prompt-pool' ? (
        <PromptPool key={`${guild.id}-prompt-pool`} guild={guild} />
      ) : (
        <BotSettings key={`${guild.id}-settings`} guild={guild} />
      )}
    </>
  );
}
