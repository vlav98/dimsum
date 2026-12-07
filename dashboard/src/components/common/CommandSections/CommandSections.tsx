import type { DashboardData } from '../../../types/dashboard';
import CommandList from '../CommandList/CommandList';
import './CommandSections.css';

export default function CommandSections({
  commands,
}: {
  commands: DashboardData['commands'];
}) {
  if (!commands.some((command) => command.subcategory))
    return <CommandList commands={commands} />;

  const isArtCatalog = commands.some(
    (command) =>
      command.name.startsWith('art ') || command.id?.startsWith('art-'),
  );
  const sections = new Map<string, DashboardData['commands']>();
  for (const command of commands) {
    const name =
      isArtCatalog && command.subcategory
        ? `/art ${command.subcategory.toLowerCase()}`
        : (command.subcategory ?? 'Other');
    const section = sections.get(name) ?? [];
    section.push(command);
    sections.set(name, section);
  }
  return (
    <>
      {[...sections].map(([name, section]) => (
        isArtCatalog ? (
          <details className="command-subcategory command-panel" key={name} open>
            <summary>{name}</summary>
            <CommandList commands={section} />
          </details>
        ) : (
          <section className="command-subcategory" key={name}>
            <h4>{name}</h4>
            <CommandList commands={section} />
          </section>
        )
      ))}
    </>
  );
}
