import { Book, Community, HomeSimple } from 'iconoir-react';
import type { Guild } from '../../../lib/api';
import ServerNavigation from '../ServerNavigation/ServerNavigation';
import './AppSidebar.css';

export default function AppSidebar({
  route,
  guild,
  serverPage,
}: {
  route: string;
  guild?: Guild;
  serverPage?: string;
}) {
  return (
    <aside className="sidebar">
      <p className="nav-section-label">DASHBOARD</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        <a
          href="#/"
          aria-current={route === '#/' || route === '#' ? 'page' : undefined}
        >
          <HomeSimple
            className="nav-icon"
            aria-hidden="true"
            focusable="false"
          />
          Overview
        </a>
        <a
          href="#/servers"
          aria-current={
            route === '#/servers' || serverPage ? 'page' : undefined
          }
        >
          <Community
            className="nav-icon"
            aria-hidden="true"
            focusable="false"
          />
          My servers
        </a>
      </nav>
      <p className="nav-section-label">YOUR LIBRARY</p>
      <nav className="sidebar-nav" aria-label="Library navigation">
        <a
          href="#/saved"
          aria-current={route === '#/saved' ? 'page' : undefined}
        >
          <Book className="nav-icon" aria-hidden="true" focusable="false" />
          My saved prompts
        </a>
        <a
          href="#/characters"
          aria-current={route === '#/characters' ? 'page' : undefined}
        >
          <Book className="nav-icon" aria-hidden="true" focusable="false" />
          My characters
        </a>
      </nav>
      {guild?.botPresent && serverPage && (
        <ServerNavigation guild={guild} page={serverPage} />
      )}
      <p className="sidebar-note">DimSum · Your community, your settings.</p>
    </aside>
  );
}
