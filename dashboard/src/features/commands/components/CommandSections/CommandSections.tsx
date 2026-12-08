import type { DashboardData } from '../../../../types/dashboard';
import CommandList from '../CommandList/CommandList';
import './CommandSections.css';

export default function CommandSections({
  category,
  commands,
}: {
  category?: string;
  commands: DashboardData['commands'];
}) {
  if (!commands.some((command) => command.subcategory))
    return (
      <div className="command-section-grid command-section-grid-single">
        <CommandList commands={commands} />
      </div>
    );

  const sections = new Map<string, DashboardData['commands']>();
  for (const command of commands) {
    const name = command.subcategory ?? 'Other';
    const section = sections.get(name) ?? [];
    section.push(command);
    sections.set(name, section);
  }
  const root = category === 'antiArtBlock' ? 'art' : category;
  const panelTitle = (name: string) =>
    root ? `/${root} ${name.toLowerCase()}` : name;

  return (
    <div
      className={`command-section-grid${sections.size === 1 ? ' command-section-grid-single' : ''}`}
    >
      {[...sections].map(([name, section]) => (
        <details className="command-subcategory" key={name} open>
          <summary>{panelTitle(name)}</summary>
          <CommandList commands={section} />
        </details>
      ))}
    </div>
  );
}
