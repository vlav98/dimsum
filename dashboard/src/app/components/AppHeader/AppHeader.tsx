import type { User } from '../../../types/dashboard';
import type { Guild } from '../../../lib/api';
import ServerSwitcher from '../ServerSwitcher/ServerSwitcher';
import Button from '../../../components/common/Button/Button';
import './AppHeader.css';

export default function AppHeader({
  user,
  guilds,
  guild,
  serverPage,
  onLogout,
}: {
  user: User;
  guilds?: Guild[];
  guild?: Guild;
  serverPage?: string;
  onLogout: () => void;
}) {
  return (
    <header className="topbar">
      <a className="brand" href="#/">
        DIMSUM <span>CONTROL PANEL</span>
      </a>
      <div className="topbar-actions">
        <ServerSwitcher guilds={guilds} guild={guild} serverPage={serverPage} />
        <div className="account">
          {user.avatar ? (
            <img
              className="avatar"
              src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=96`}
              alt=""
            />
          ) : (
            <span className="avatar avatar-fallback" aria-hidden="true">
              {user.displayName.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="account-name">{user.displayName}</span>
          <Button variant="text" onClick={onLogout}>
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
