import Heading from '../../components/common/Heading/Heading';
import type { Guild } from '../../lib/api';
import ContentCard from '../../components/common/ContentCard/ContentCard';
import Feedback from '../../components/common/Feedback/Feedback';
import LoadState from '../../components/common/LoadState/LoadState';
import SettingForm from '../../features/bot-settings/components/SettingForm/SettingForm';
import Select from '../../components/common/Select/Select';
import Button from '../../components/common/Button/Button';
import { useBotSettings } from '../../features/bot-settings/hooks/useBotSettings';

export default function BotSettings({ guild }: { guild: Guild }) {
  const model = useBotSettings(guild.id);
  const { settings, nicknameSettings } = model;
  return (
    <ContentCard>
      <Heading level={2}>Bot settings</Heading>
      <Feedback error={model.error} notice={model.notice} />
      {!settings || !nicknameSettings ? (
        <LoadState
          error={model.error}
          label="Loading bot settings…"
          onRetry={model.refresh}
        />
      ) : (
        <fieldset className="reaction-form" disabled={model.busy}>
          <SettingForm
            id="bot-nickname"
            label="Bot nickname"
            name="nickname"
            value={model.nickname}
            onChange={model.setNickname}
            onSave={() => void model.save('nickname')}
            onReset={() => void model.save('nickname', true)}
            canReset={!!nicknameSettings.nickname}
            inputProps={{
              maxLength: 32,
              placeholder: nicknameSettings.username,
            }}
            help="Only changes the bot's nickname in this server. Requires Change Nickname permission."
          />
          <SettingForm
            id="prefix-input"
            label="Prefix (1–5 characters)"
            name="prefix"
            value={model.prefix}
            onChange={model.setPrefix}
            onSave={() => void model.save('prefix')}
            onReset={() => void model.save('prefix', true)}
            canReset={settings.isCustom}
            inputProps={{
              minLength: 1,
              maxLength: 5,
              required: true,
              className: 'text-input prefix-input',
            }}
            help="Applies to message commands in this server, not slash commands."
          />
          <label className="field-label" htmlFor="server-language">
            Scheduled post language
          </label>
          <Select
            id="server-language"
            value={model.language}
            onChange={(event) =>
              model.setLanguage(event.target.value === 'fr' ? 'fr' : 'en-US')
            }
          >
            <option value="en-US">English</option>
            <option value="fr">Français</option>
          </Select>
          <Button onClick={() => void model.save('language')}>
            Save language
          </Button>
        </fieldset>
      )}
    </ContentCard>
  );
}
