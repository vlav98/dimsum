import Heading from '../../../../components/common/Heading/Heading';
import type { RoleMessage } from '../../types';
import Button from '../../../../components/common/Button/Button';
import type { ReactionRoleEditor } from '../../hooks/useReactionRoleEditor';

export default function ConfiguredMessages({
  messages,
  editor,
}: {
  messages: RoleMessage[];
  editor: ReactionRoleEditor;
}) {
  return (
    <div className="configured-messages">
      <Heading level={3}>Configured messages</Heading>
      {messages.length === 0 ? (
        <p className="empty-state">No reaction-role messages yet.</p>
      ) : (
        <ul className="configured-list">
          {messages.map((message) => (
            <li key={message.messageId}>
              <div>
                <a
                  href={`https://discord.com/channels/${message.guildId}/${message.channelId}/${message.messageId}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open message
                </a>
                <p className="message-preview">{message.content}</p>
              </div>
              <div className="message-actions">
                <Button
                  variant="text"
                  disabled={editor.busy}
                  onClick={() => editor.editMessage(message)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  disabled={editor.busy}
                  onClick={() => void editor.deleteMessage(message.messageId)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
