// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { docTemplates, getTemplateById } from './templates';
import { blocksToText } from '../lib/docxExport';
import { COMMON_DOC_FIELDS, formatDateRu } from '../lib/docHelpers';

describe('шаблоны документов', () => {
  it('содержит шесть шаблонов с уникальными идентификаторами', () => {
    expect(docTemplates).toHaveLength(6);
    expect(new Set(docTemplates.map((template) => template.id)).size).toBe(6);
  });

  it.each(docTemplates.map((template) => [template.id, template] as const))(
    'корректно собирает текст шаблона %s с пустыми полями',
    (_id, template) => {
      const text = blocksToText(template.build({ date: '2026-01-20' }));
      expect(text).toContain(template.docType);
      expect(text).toContain(template.subject);
      expect(text).toContain('Подпись');
      expect(text).not.toContain('undefined');
      expect(text).not.toContain('NaN');
      expect(text).toContain('20.01.2026');
    },
  );

  it('подставляет данные заявителя и услугу в заявление о перерасчёте', () => {
    const template = getTemplateById('utility_recalc')!;
    const text = blocksToText(
      template.build({
        recipient: 'ООО «УК Пример»',
        fullName: 'Иванов Иван Иванович',
        address: 'г. Москва, ул. Тестовая, д. 1, кв. 2',
        account: '12345',
        service: 'горячее водоснабжение',
        periodFrom: '2026-01-10',
        periodTo: '2026-01-15',
        violationDescription: 'горячая вода отсутствовала',
      }),
    );
    expect(text).toContain('Иванов Иван Иванович');
    expect(text).toContain('горячее водоснабжение');
    expect(text).toContain('с 10.01.2026 по 15.01.2026');
    expect(text).toContain('частью 4 статьи 157');
  });

  it('подставляет сумму ущерба в претензию о заливе', () => {
    const template = getTemplateById('damage_claim')!;
    const text = blocksToText(
      template.build({
        fullName: 'Петров Пётр',
        incidentDate: '2026-01-05',
        damageAmount: '125 000',
        assessmentBasis: 'отчёт оценки № 7',
      }),
    );
    expect(text).toContain('125 000 руб.');
    expect(text).toContain('отчёт оценки № 7');
    expect(text).toContain('05.01.2026');
  });

  it('форматирует дату в российском формате', () => {
    expect(formatDateRu('2026-03-09')).toBe('09.03.2026');
    expect(formatDateRu('')).toContain('20__');
  });

  it('содержит общие поля заявителя', () => {
    const keys = COMMON_DOC_FIELDS.map((field) => field.key);
    expect(keys).toEqual(expect.arrayContaining(['fullName', 'address', 'account', 'contact', 'date']));
  });
});
