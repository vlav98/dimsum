import type { ReactionRoleDetails } from '../reaction-roles/types';
import type { WritingSettings } from '../community-writing/types';

export type Details = ReactionRoleDetails & {
  writing: WritingSettings;
};
