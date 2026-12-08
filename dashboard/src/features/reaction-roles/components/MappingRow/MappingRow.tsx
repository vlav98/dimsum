import { Xmark } from 'iconoir-react';
import type { ReactionRoleDetails, Mapping } from '../../types';
import type { ReactionRoleEditor } from '../../hooks/useReactionRoleEditor';
import EmojiInput from '../EmojiInput/EmojiInput';
import Select from '../../../../components/common/Select/Select';
import Button from '../../../../components/common/Button/Button';

export default function MappingRow({
  mapping,
  index,
  details,
  editor,
}: {
  mapping: Mapping;
  index: number;
  details: ReactionRoleDetails;
  editor: ReactionRoleEditor;
}) {
  return (
    <div className="mapping-row">
      <EmojiInput
        index={index}
        value={mapping.emoji}
        emojis={details.emojis}
        onChange={(emoji) => editor.updateMapping(index, { emoji })}
      />
      <Select
        aria-label={`Role ${index + 1}`}
        required
        value={mapping.roleId}
        onChange={(event) =>
          editor.updateMapping(index, { roleId: event.target.value })
        }
      >
        <option value="">Choose role</option>
        {mapping.roleId &&
          !details.roles.some((role) => role.id === mapping.roleId) && (
            <option value={mapping.roleId}>Unavailable role</option>
          )}
        {details.roles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.name}
          </option>
        ))}
      </Select>
      {editor.mappings.length > 1 && (
        <Button
          variant="unstyled"
          className="remove-mapping"
          type="button"
          aria-label={`Remove mapping ${index + 1}`}
          onClick={() => editor.removeMapping(index)}
        >
          <Xmark width={18} height={18} aria-hidden="true" focusable="false" />
        </Button>
      )}
    </div>
  );
}
