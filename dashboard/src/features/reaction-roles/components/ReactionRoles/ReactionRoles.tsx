import Heading from '../../../../components/common/Heading/Heading';
import type { ReactionRoleDetails } from '../../types';
import ContentCard from '../../../../components/common/ContentCard/ContentCard';
import type { ReactionRoleEditor } from '../../hooks/useReactionRoleEditor';
import ReactionRoleForm from '../ReactionRoleForm/ReactionRoleForm';
import ConfiguredMessages from '../ConfiguredMessages/ConfiguredMessages';
import './ReactionRoles.css';

export default function ReactionRoles({
  details,
  editor,
}: {
  details: ReactionRoleDetails;
  editor: ReactionRoleEditor;
}) {
  return (
    <ContentCard className="feature-card">
      <p className="eyebrow">SELF-ASSIGNABLE ROLES</p>
      <Heading level={2}>
        {editor.editing
          ? 'Edit reaction-role message'
          : 'Create reaction-role message'}
      </Heading>
      <p className="form-description">
        Members gain a role when they react and lose it when they remove their
        reaction. Editing does not retroactively change roles already assigned.
      </p>
      <section className="feature-section">
        {details.channels.length === 0 || details.roles.length === 0 ? (
          <p className="empty-state">
            The bot needs Manage Roles, an accessible text channel, and a role
            above the roles being offered.
          </p>
        ) : (
          <ReactionRoleForm details={details} editor={editor} />
        )}
      </section>
      <section className="feature-section">
        <ConfiguredMessages messages={details.messages} editor={editor} />
      </section>
    </ContentCard>
  );
}
