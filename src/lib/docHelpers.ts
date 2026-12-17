import type { DocBlock, DocTemplate, DocValues } from '../types';

export const COMMON_DOC_FIELDS = [
  { key: 'fullName', label: 'ФИО заявителя', placeholder: 'Иванов Иван Иванович', hint: 'Как в паспорте' },
  { key: 'address', label: 'Адрес квартиры', placeholder: 'г. Москва, ул. Примерная, д. 1, кв. 10' },
  { key: 'account', label: 'Лицевой счёт', placeholder: '1234567890' },
  { key: 'contact', label: 'Телефон и e-mail', placeholder: '+7 (900) 000-00-00, mail@example.ru' },
  { key: 'date', label: 'Дата документа', type: 'date' as const },
];

export function fieldValue(values: DocValues, key: string, fallback = '______________________________'): string {
  const value = (values[key] ?? '').trim();
  return value || fallback;
}

export function sentenceValue(values: DocValues, key: string, fallback = '______________________________'): string {
  return fieldValue(values, key, fallback).replace(/\.+$/, '');
}

export function formatDateRu(value: string | undefined, fallback = '«___» ____________ 20__ г.'): string {
  if (!value) return fallback;
  const [year, month, day] = value.split('-');
  if (!year || !month || !day) return value;
  return `${day}.${month}.${year}`;
}

export function formatDateNumeric(value: string | undefined, fallback = '__.__.____'): string {
  if (!value) return fallback;
  const [year, month, day] = value.split('-');
  if (!year || !month || !day) return value;
  return `${day}.${month}.${year}`;
}

export function headerBlocks(template: DocTemplate, values: DocValues): DocBlock[] {
  const recipientPrefix = template.recipientPrefix ?? 'В';
  return [
    { align: 'right', text: `${recipientPrefix} ${fieldValue(values, 'recipient', template.recipientPlaceholder || '______________________________')}` },
    { align: 'right', text: `Заявитель: ${fieldValue(values, 'fullName', '______________________________')}` },
    { align: 'right', text: `Адрес: ${fieldValue(values, 'address', '______________________________')}` },
    { align: 'right', text: `Лицевой счёт: ${fieldValue(values, 'account', '________________')}` },
    { align: 'right', text: `Телефон, e-mail: ${fieldValue(values, 'contact', '______________________________')}`, spaceAfter: true },
    { align: 'center', text: template.docType, bold: true },
    { align: 'center', text: template.subject, bold: true, spaceAfter: true },
  ];
}

export function signatureBlocks(values: DocValues): DocBlock[] {
  return [
    { align: 'left', text: `Дата: ${formatDateRu(values.date)}`, spaceAfter: true },
    { align: 'right', text: `Подпись: ________________ / ${fieldValue(values, 'fullName', '________________')} /` },
  ];
}

export function paragraph(text: string, extra: Partial<DocBlock> = {}): DocBlock {
  return { align: 'justify', text: `\t${text}`, spaceAfter: true, ...extra };
}

export function numberedList(items: string[]): DocBlock[] {
  return items.map((item, index) => ({
    align: 'justify' as const,
    text: `${index + 1}. ${item}`,
  }));
}

export function attachmentsBlock(items: string[]): DocBlock[] {
  return [
    { align: 'left', text: 'Приложения:', bold: true, spaceAfter: true },
    ...items.map((item, index) => ({
      align: 'left' as const,
      text: `${index + 1}. ${item}`,
    })),
    { align: 'left', text: '' },
  ];
}
