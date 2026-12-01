import type { DashboardData } from '../../../../types/dashboard';
import CommandSections from '../../../../components/common/CommandSections/CommandSections';
import ContentCard from '../../../../components/common/ContentCard/ContentCard';

export default function CommandCatalog({
  category,
  commands,
}: {
  category: string;
  commands: DashboardData['commands'];
}) {
  const configurable = [
    'community-write-daily',
    'community-write-group-prompt',
    'admin-config-writing-channel',
    'admin-config-reactionroles',
    'art-draw-palette-challenge',
  ];
  return (
    <ContentCard>
      <h3>{category}</h3>
      <CommandSections commands={commands} />
      {!commands.some((command) =>
        configurable.includes(command.id ?? command.name),
      ) && (
        <p className="field-help">
          These commands are configured when you run them in Discord; no
          server-wide settings are needed.
        </p>
      )}
    </ContentCard>
  );
}
