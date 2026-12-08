import TextInput from '../../../../components/common/TextInput/TextInput';
import type { ReactionRoleDetails } from '../../types';
import Button from '../../../../components/common/Button/Button';
import type { ReactionRoleEditor } from '../../hooks/useReactionRoleEditor';
import ReactionChannelFields from '../ReactionChannelFields/ReactionChannelFields';
import MappingsEditor from '../MappingsEditor/MappingsEditor';

export default function ReactionRoleForm({
  details,
  editor,
}: {
  details: ReactionRoleDetails;
  editor: ReactionRoleEditor;
}) {
  return (
    <form onSubmit={(event) => void editor.saveMessage(event)}>
      <fieldset className="reaction-form" disabled={editor.busy}>
        <ReactionChannelFields channels={details.channels} editor={editor} />
        <label className="field-label" htmlFor="reaction-content">
          Message
        </label>
        <TextInput
          multiline
          id="reaction-content"
          className="message-textarea"
          value={editor.content}
          maxLength={2000}
          required
          onChange={(event) => editor.setContent(event.target.value)}
        />
        <p className="field-help">
          Choose a default/server emoji, paste a Unicode emoji, or enter a code
          such as :heart: or :server_emoji_name:.
        </p>
        <MappingsEditor details={details} editor={editor} />
        <Button variant="primary" type="submit" className="form-submit">
          {editor.busy
            ? 'Saving…'
            : editor.editing
              ? 'Save changes'
              : 'Publish message'}
        </Button>
        {editor.editing && (
          <Button variant="text" onClick={editor.clearEditor}>
            Cancel editing
          </Button>
        )}
      </fieldset>
    </form>
  );
}
