import Heading from '../../../components/common/Heading/Heading';
import type { Guild } from '../../../lib/api';
import ContentCard from '../../../components/common/ContentCard/ContentCard';
import Button from '../../../components/common/Button/Button';
import type { DashboardData, User } from '../../../types/dashboard';
import Overview from '../../../pages/Overview/Overview';
import Servers from '../../../pages/Servers/Servers';
import SavedPrompts from '../../../pages/SavedPrompts/SavedPrompts';
import Characters from '../../../pages/Characters/Characters';
import ServerPage from '../ServerPage/ServerPage';

export default function AppContent({
  user,
  dashboard,
  route,
  guild,
  serverPage,
  onRefresh,
}: {
  user: User;
  dashboard: DashboardData | null;
  route: string;
  guild?: Guild;
  serverPage?: string;
  onRefresh: () => void;
}) {
  if (!dashboard)
    return (
      <ContentCard>
        <Heading level={1}>Dashboard unavailable</Heading>
        <Button onClick={onRefresh}>Try again</Button>
      </ContentCard>
    );
  if (route === '#/' || route === '#')
    return <Overview user={user} dashboard={dashboard} onRefresh={onRefresh} />;
  if (route === '#/servers')
    return (
      <Servers
        guilds={dashboard.guilds.filter((entry) => entry.canManage)}
        onRefresh={onRefresh}
      />
    );
  if (route === '#/saved') return <SavedPrompts key="personal" />;
  if (route === '#/characters') return <Characters />;
  if (guild?.botPresent && serverPage)
    return (
      <ServerPage
        guild={guild}
        page={serverPage}
        commands={dashboard.commands}
      />
    );
  return (
    <ContentCard>
      <Heading level={1}>Page unavailable</Heading>
      <p>This server is not shared with the bot, or you do not have access.</p>
      <a href="#/">Back to Overview</a>
    </ContentCard>
  );
}
