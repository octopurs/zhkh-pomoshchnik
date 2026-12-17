export type TopicCategory =
  | 'Коммунальные услуги'
  | 'Начисления'
  | 'Дом и УК'
  | 'Соседи и порядок';

export interface LegalNorm {
  name: string;
  note: string;
}

export interface TopicStep {
  title: string;
  text: string;
}

export interface ContactChannel {
  name: string;
  text: string;
}

export interface Topic {
  id: string;
  title: string;
  cardTitle: string;
  category: TopicCategory;
  icon: string;
  short: string;
  keywords: string[];
  emergency?: string;
  quickAnswer: string;
  steps: TopicStep[];
  norms: LegalNorm[];
  documents: string[];
  contacts: ContactChannel[];
  deadline: string;
  templateId?: string;
  sampleQuestions: string[];
}

export type PageId = 'dashboard' | 'consultant' | 'situations' | 'documents' | 'calculator';

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text?: string;
  topicId?: string;
  intent?: FollowUpIntent;
  quickReplies?: string[];
}

export type FollowUpIntent = 'documents' | 'contacts' | 'deadline' | 'first-step';

export interface DocBlock {
  align: 'left' | 'right' | 'center' | 'justify';
  text: string;
  bold?: boolean;
  uppercase?: boolean;
  spaceAfter?: boolean;
  italic?: boolean;
}

export interface DocField {
  key: string;
  label: string;
  placeholder?: string;
  type?: 'text' | 'textarea' | 'date' | 'select';
  options?: string[];
  hint?: string;
  wide?: boolean;
}

export interface DocValues {
  [key: string]: string;
}

export interface DocTemplate {
  id: string;
  title: string;
  shortTitle: string;
  docType: 'ЗАЯВЛЕНИЕ' | 'ЖАЛОБА' | 'ПРЕТЕНЗИЯ';
  description: string;
  category: string;
  icon: string;
  topicId?: string;
  recipientLabel: string;
  recipientPlaceholder: string;
  recipientPrefix?: string;
  subject: string;
  fields: DocField[];
  build: (values: DocValues) => DocBlock[];
}
