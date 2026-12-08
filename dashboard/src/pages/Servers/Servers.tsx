import Heading from '../../components/common/Heading/Heading';
import type { Guild } from '../../lib/api';
import Button from '../../components/common/Button/Button';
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
      <div className="page-heading">
        <div>
          <p className="eyebrow">SERVER MANAGEMENT</p>
          <Heading level={1}>My servers</Heading>
          <p className="intro">
            Choose a server where you have Administrator or Manage Server
            permission.
          </p>
        </div>
        <Button onClick={onRefresh}>Refresh</Button>
      </div>
      <ServerList guilds={guilds} />
    </>
  );
}
