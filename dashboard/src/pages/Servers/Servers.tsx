import type { Guild } from '../../lib/api';
import PageHeading from '../../components/common/PageHeading/PageHeading';
import ServerList from './components/ServerList/ServerList';

export default function Servers({
  guilds,
  onRefresh,
}: {
  guilds: Guild[];
  onRefresh: () => void;
}) {
  return (
    <>
      <PageHeading
        eyebrow="SERVER MANAGEMENT"
        title="My servers"
        description={
          <>
            Choose a server where you have Administrator or Manage Server
            permission.
          </>
        }
        onRefresh={onRefresh}
      />
      <ServerList guilds={guilds} />
    </>
  );
}
