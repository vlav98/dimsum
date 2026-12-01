import { useEffect, useState } from 'react';
import { errorMessage, getJson, mutate } from '../../../lib/api';

type PrefixSettings = { prefix: string; isCustom: boolean };
type NicknameSettings = { nickname: string | null; username: string };
type Language = 'en-US' | 'fr';

export function useBotSettings(guildId: string) {
  const [settings, setSettings] = useState<PrefixSettings | null>(null);
  const [nicknameSettings, setNicknameSettings] =
    useState<NicknameSettings | null>(null);
  const [prefix, setPrefix] = useState('');
  const [nickname, setNickname] = useState('');
  const [language, setLanguage] = useState<Language>('en-US');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const base = `/api/guilds/${guildId}/settings`;

  useEffect(() => {
    let active = true;
    setError('');
    void Promise.all([
      getJson<PrefixSettings>(base),
      getJson<NicknameSettings>(`${base}/nickname`),
      getJson<{ language: Language }>(`${base}/language`),
    ])
      .then(([prefixSettings, nameSettings, languageSettings]) => {
        if (!active) return;
        setSettings(prefixSettings);
        setPrefix(prefixSettings.prefix);
        setNicknameSettings(nameSettings);
        setNickname(nameSettings.nickname ?? '');
        setLanguage(languageSettings.language);
      })
      .catch((loadError: unknown) => {
        if (active) setError(errorMessage(loadError));
      });
    return () => {
      active = false;
    };
  }, [base, refreshKey]);

  async function save(kind: 'prefix' | 'nickname' | 'language', reset = false) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (kind === 'prefix') {
        const response = await mutate(
          `${base}/prefix`,
          reset ? 'DELETE' : 'PUT',
          reset ? undefined : { prefix },
        );
        const result: PrefixSettings = await response.json();
        setSettings(result);
        setPrefix(result.prefix);
      } else if (kind === 'nickname') {
        const response = await mutate(`${base}/nickname`, 'PUT', {
          nickname: reset ? null : nickname.trim() || null,
        });
        const result: NicknameSettings = await response.json();
        setNicknameSettings(result);
        setNickname(result.nickname ?? '');
      } else {
        const response = await mutate(`${base}/language`, 'PUT', { language });
        const result: { language: Language } = await response.json();
        setLanguage(result.language);
      }
      setNotice(
        kind === 'prefix'
          ? 'Prefix saved.'
          : kind === 'nickname'
            ? 'Nickname saved.'
            : 'Language saved.',
      );
    } catch (saveError) {
      setError(errorMessage(saveError));
    } finally {
      setBusy(false);
    }
  }
  return {
    settings,
    nicknameSettings,
    prefix,
    setPrefix,
    nickname,
    setNickname,
    language,
    setLanguage,
    busy,
    error,
    notice,
    save,
    refresh: () => setRefreshKey((key) => key + 1),
  };
}
