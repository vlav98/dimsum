import type { Channel } from '../../components/common/ChannelCombobox/types';

export type Emoji = {
  name: string;
  value: string;
  imageUrl: string | null;
  source: string;
};
export type Role = { id: string; name: string };
export type Mapping = { emoji: string; roleId: string };
export type RoleMessage = {
  guildId: string;
  messageId: string;
  channelId: string;
  content: string;
  mappings: Mapping[];
};
export type ReactionRoleDetails = {
  channels: Channel[];
  roles: Role[];
  emojis: Emoji[];
  messages: RoleMessage[];
};
