import type { Guild } from '../../../lib/api';
import Select from '../../../components/common/Select/Select';

export default function ServerSwitcher({
  guilds,
  guild,
  serverPage,
}: {
  guilds?: Guild[];
  guild?: Guild;
  serverPage?: string;
}) {
  const available = guilds?.filter((entry) => entry.botPresent) ?? [];
  const placeholder = !guilds
    ? 'Servers unavailable'
    : available.length === 0
      ? 'No shared servers'
      : 'Select a server';

  return (
    <Select
      wrapperClassName="topbar-server-select-wrap"
      aria-label="Switch server"
      value={guild?.botPresent ? guild.id : ''}
      disabled={available.length === 0}
      onChange={(event) => {
        const target = available.find(
          (entry) => entry.id === event.target.value,
        );
        if (!target) return;
        const page = !target.canManage ? 'saved' : (serverPage ?? 'settings');
        window.location.hash = `#/servers/${target.id}/${page}`;
      }}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {available.map((entry) => (
        <option key={entry.id} value={entry.id}>
          {entry.name}
        </option>
      ))}
    </Select>
  );
}
