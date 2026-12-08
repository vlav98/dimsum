export const poolKinds = ['tag', 'twist', 'idea', 'personality'] as const;
export type PoolKind = (typeof poolKinds)[number];
export type PoolMode = 'builtin_custom' | 'custom_only';
export type PoolEntry = {
  id: string;
  kind: PoolKind;
  content: string;
  enabled: boolean;
};
export type PoolDraft = Omit<PoolEntry, 'id'>;
export const poolLabels: Record<PoolKind, string> = {
  tag: 'Writing tag',
  twist: 'Plot twist',
  idea: 'Story idea',
  personality: 'OC personality trait',
};
