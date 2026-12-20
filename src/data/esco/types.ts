export type EscoCategory =
  | 'software-web'
  | 'data-ai'
  | 'infra-security'
  | 'design-media'
  | 'management-business'
  | 'marketing-sales'
  | 'communication-soft'
  | 'languages';

export interface EscoSkill {
  id: string;
  label: string;
  category: EscoCategory;
  aliases: readonly string[];
}
