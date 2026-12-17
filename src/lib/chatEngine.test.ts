// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { detectFollowUpIntent, findTopic, replyToQuery } from './chatEngine';

const cases: Array<[string, string]> = [
  ['Нет горячей воды уже третий день, что делать?', 'hot-water'],
  ['Из горячего крана идёт холодная вода', 'hot-water'],
  ['В квартире холодные батареи, +15 градусов', 'heating'],
  ['УК не ремонтирует протекающую крышу', 'uk-repair'],
  ['Управляющая компания игнорирует заявки', 'uk-repair'],
  ['Сосед залил квартиру, вода с потолка', 'flood'],
  ['Большая сумма в квитанции за воду', 'billing'],
  ['Большие суммы в строке КР на СОИ', 'soi'],
  ['У меня долг за ЖКУ, могут ли выселить?', 'debt'],
  ['Незаконно используют деньги капремонта', 'caprep'],
  ['Не вывозят мусор, контейнер переполнен', 'garbage'],
  ['Шумные соседи сверлят стену ночью', 'noise'],
  ['Сосед сносит несущую стену, пошли трещины', 'remodeling'],
];

describe('findTopic', () => {
  it.each(cases)('определяет тему для запроса: %s', (query, expected) => {
    const match = findTopic(query);
    expect(match?.topic.id).toBe(expected);
  });

  it('не выбирает тему для пустого запроса', () => {
    expect(findTopic('   ')).toBeNull();
  });
});

describe('follow-up intents', () => {
  it('распознаёт запрос документов', () => {
    expect(detectFollowUpIntent('Какие документы подготовить?')).toBe('documents');
  });

  it('распознаёт запрос инстанций', () => {
    expect(detectFollowUpIntent('Куда обращаться с жалобой?')).toBe('contacts');
  });

  it('распознаёт вопрос о сроках', () => {
    expect(detectFollowUpIntent('Сколько ждать ответа?')).toBe('deadline');
  });

  it('распознаёт вопрос о первом шаге', () => {
    expect(detectFollowUpIntent('С чего начать?')).toBe('first-step');
  });
});

describe('replyToQuery', () => {
  it('возвращает тему и уточняющие вопросы для нового вопроса', () => {
    const reply = replyToQuery('У меня нет горячей воды');
    expect(reply.topicId).toBe('hot-water');
    expect(reply.intent).toBeUndefined();
    expect(reply.quickReplies?.length).toBeGreaterThan(2);
  });

  it('продолжает диалог по контексту', () => {
    const reply = replyToQuery('Какие документы подготовить?', 'hot-water');
    expect(reply.topicId).toBe('hot-water');
    expect(reply.intent).toBe('documents');
  });

  it('переключает тему, если пользователь задал новый вопрос', () => {
    const reply = replyToQuery('Соседи шумят после 23:00', 'hot-water');
    expect(reply.topicId).toBe('noise');
    expect(reply.intent).toBeUndefined();
  });

  it('предлагает шаблон по команде «как составить заявление»', () => {
    const reply = replyToQuery('Как составить заявление?', 'billing');
    expect(reply.topicId).toBe('billing');
    expect(reply.intent).toBe('documents');
    expect(reply.text).toContain('Документы');
  });

  it('вежливо уточняет тему для непонятного запроса', () => {
    const reply = replyToQuery('Не знаю, с чего начать, помогите');
    expect(reply.topicId).toBeUndefined();
    expect(reply.text).toContain('Уточните, пожалуйста');
    expect(reply.quickReplies?.length).toBeGreaterThan(2);
  });
});
