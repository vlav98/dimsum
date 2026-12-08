import Heading from '../../../../components/common/Heading/Heading';
import type { DashboardData } from '../../../../types/dashboard';
import CommandSections from '../../../../components/common/CommandSections/CommandSections';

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
  const contents = (
    <>
      <Heading level={3}>{category}</Heading>
      <CommandSections category={category} commands={commands} />
      {!commands.some((command) =>
        configurable.includes(command.id ?? command.name),
      ) && (
        <p className="field-help">
          These commands are configured when you run them in Discord; no
          server-wide settings are needed.
        </p>
      )}
    </>
  );
  return <div className="command-catalog">{contents}</div>;
}
