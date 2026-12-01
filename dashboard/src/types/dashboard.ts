import type { Guild } from '../lib/api';

export type User = { id: string; displayName: string; avatar: string | null };

export type CommandOption = {
  name: string;
  description: string;
  type?: number;
  required?: boolean;
  options?: CommandOption[];
  choices?: { name: string; value: string | number }[];
  min_value?: number;
  max_value?: number;
};

export type DashboardData = {
  status: {
    online: boolean;
    username: string | null;
    guildCount: number;
    uptimeMs: number | null;
  };
  guilds: Guild[];
  commands: {
    id?: string;
    name: string;
    description: string;
    category?: string;
    subcategory?: string;
    options?: CommandOption[];
  }[];
};
