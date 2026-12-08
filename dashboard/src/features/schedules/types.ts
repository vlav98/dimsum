export type DailySettings = {
  enabled: boolean;
  channelId: string | null;
  time: string;
  kind: 'prompt' | 'challenge';
  lastPostedDate: string | null;
};
