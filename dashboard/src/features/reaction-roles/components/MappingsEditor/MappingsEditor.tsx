import type { ReactionRoleDetails } from '../../types';
import Button from '../../../../components/common/Button/Button';
import type { ReactionRoleEditor } from '../../hooks/useReactionRoleEditor';
import MappingRow from '../MappingRow/MappingRow';

export default function MappingsEditor({
  details,
  editor,
}: {
  details: ReactionRoleDetails;
  editor: ReactionRoleEditor;
}) {
  return (
    <>
      <div className="mapping-heading">
        <span className="field-label">Emoji and role pairs (up to 10)</span>
        {editor.mappings.length < 10 && (
          <Button variant="text" onClick={editor.addMapping}>
            Add pair
          </Button>
        )}
      </div>
      {editor.mappings.map((mapping, index) => (
        <MappingRow
          key={`${editor.editing}-${index}`}
          mapping={mapping}
          index={index}
          details={details}
          editor={editor}
        />
      ))}
    </>
  );
}
