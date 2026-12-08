import Heading from '../../../../components/common/Heading/Heading';
import { ArrowRight } from 'iconoir-react';
import type { Guild } from '../../../../lib/api';
import ContentCard from '../../../../components/common/ContentCard/ContentCard';
import Button from '../../../../components/common/Button/Button';
import './ServerList.css';

export default function ServerList({ guilds }: { guilds: Guild[] }) {
  return (
    <ContentCard>
      <div className="section-heading">
        <Heading level={2}>Your servers</Heading>
        <span className="count-pill">{guilds.length}</span>
      </div>
      {guilds.length === 0 ? (
        <p className="empty-state">
          No servers where you have Administrator or Manage Server permission
          were found.
        </p>
      ) : (
        <ul className="server-grid">
          {guilds.map((entry) => {
            const content = (
              <>
                <span className="server-tile-banner" aria-hidden="true">
                  {entry.icon ? (
                    <img
                      className="guild-icon"
                      src={`https://cdn.discordapp.com/icons/${entry.id}/${entry.icon}.png?size=128`}
                      alt=""
                    />
                  ) : (
                    <span className="guild-icon guild-fallback">
                      {entry.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="server-tile-body">
                  <strong className="server-name">{entry.name}</strong>
                  <span
                    className={`presence-pill ${entry.botPresent ? 'present' : 'absent'}`}
                  >
                    {entry.botPresent ? 'Bot added' : 'Bot not added'}
                  </span>
                  <span className="server-tile-action">
                    {entry.botPresent
                      ? 'Manage server'
                      : 'Add DimSum to enable settings'}
                    {entry.botPresent && (
                      <ArrowRight
                        width={16}
                        height={16}
                        aria-hidden="true"
                        focusable="false"
                      />
                    )}
                  </span>
                </span>
              </>
            );
            return (
              <li key={entry.id}>
                {entry.botPresent ? (
                  <a
                    className="server-tile"
                    href={`#/servers/${entry.id}/settings`}
                    aria-label={`Open ${entry.name}`}
                  >
                    {content}
                  </a>
                ) : (
                  <Button
                    variant="unstyled"
                    className="server-tile"
                    type="button"
                    disabled
                    aria-label={`${entry.name}: bot not added`}
                  >
                    {content}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </ContentCard>
  );
}
