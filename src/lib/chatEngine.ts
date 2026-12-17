import { topics, getTopicById } from '../data/topics';
import type { FollowUpIntent, Topic } from '../types';

export interface EngineReply {
  topicId?: string;
  intent?: FollowUpIntent;
  text?: string;
  quickReplies?: string[];
  confidence?: 'high' | 'low';
}

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}+]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countPhrase(text: string, phrase: string): number {
  const normalized = normalizeText(phrase);
  if (!normalized) return 0;
  let count = 0;
  let index = text.indexOf(normalized);
  while (index !== -1) {
    count += 1;
    index = text.indexOf(normalized, index + normalized.length);
  }
  return count;
}

export function scoreTopic(query: string, topic: Topic): number {
  const text = normalizeText(query);
  if (!text) return 0;
  let score = 0;

  for (const keyword of topic.keywords) {
    const normalized = normalizeText(keyword);
    if (!normalized) continue;
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const boundaryRegex = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}`, 'u');
    if (boundaryRegex.test(text)) {
      const words = normalized.split(' ').filter(Boolean).length;
      score += 5 + (words - 1) * 3 + normalized.length / 12;
    }
  }

  const titleWords = normalizeText(`${topic.title} ${topic.cardTitle}`)
    .split(' ')
    .filter((word) => word.length >= 5);
  const uniqueWords = Array.from(new Set(titleWords));
  for (const word of uniqueWords) {
    if (text.includes(word)) score += 1.2;
  }

  if (topic.emergency) {
    const urgentTerms = ['затоп', 'залив', 'прорвало', 'пахнет газом', 'пожар'];
    for (const term of urgentTerms) {
      if (text.includes(term)) score += 2;
    }
  }

  return score;
}

export function findTopic(query: string): { topic: Topic; score: number } | null {
  const scored = topics
    .map((topic) => ({ topic, score: scoreTopic(query, topic) }))
    .filter((item) => item.score >= 4.5)
    .sort((a, b) => b.score - a.score);
  return scored[0] ?? null;
}

export function detectFollowUpIntent(query: string): FollowUpIntent | null {
  const text = normalizeText(query);
  if (!text) return null;

  if (/(какие|какой|что за|список|перечень).*(документ|бумаг|справк|приложен)|документ.*(нужн|подготов|собрат)|что подготов|какие бумаги/.test(text)) {
    return 'documents';
  }
  if (/(куда|кому|в какую|в какие).*(обращ|жаловат|писать|идти|звонить|жалоб)|контакт|инстанц|куда жаловаться|кто контролирует/.test(text)) {
    return 'contacts';
  }
  if (/(сколько|как долго|какой срок|какие сроки|когда).*(ждать|ответ|рассмотр|перерасчет|перерасчёт|устранят)|срок.*(ответ|рассмотр|исковой|давност)|дедлайн|когда перерасчет/.test(text)) {
    return 'deadline';
  }
  if (/(с чего|что делать).*(начать|первым)|первый шаг|с чего начать|как действовать/.test(text)) {
    return 'first-step';
  }
  if (/^(что делать|что теперь|как быть|и что дальше)[? !.]*$/.test(text)) {
    return 'first-step';
  }
  return null;
}

export function getFollowUpQuickReplies(topic: Topic): string[] {
  const replies = ['Какие документы подготовить?', 'Куда обращаться?', 'Сколько ждать ответа?'];
  if (topic.templateId) replies.push('Как составить заявление?');
  return replies;
}

export function replyToQuery(query: string, contextTopicId?: string): EngineReply {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      text: 'Напишите, что произошло, — и я подскажу, с чего начать.',
    };
  }

  const match = findTopic(trimmed);
  if (match) {
    return {
      topicId: match.topic.id,
      quickReplies: getFollowUpQuickReplies(match.topic),
      confidence: match.score >= 7 ? 'high' : 'low',
    };
  }

  if (normalizeText(trimmed) === 'как составить заявление' || /состав.*(заявлен|обращен|жалоб|претенз)/.test(normalizeText(trimmed))) {
    return {
      topicId: contextTopicId,
      intent: 'documents',
      text: 'Шаблон документа можно открыть во вкладке «Документы»: данные подставляются автоматически, а готовый файл скачивается в формате Word.',
      quickReplies: contextTopicId
        ? getFollowUpQuickReplies(getTopicById(contextTopicId) ?? topics[0])
        : undefined,
    };
  }

  const intent = detectFollowUpIntent(trimmed);
  const contextTopic = getTopicById(contextTopicId);
  if (intent && contextTopic) {
    return {
      topicId: contextTopic.id,
      intent,
      quickReplies: getFollowUpQuickReplies(contextTopic).filter((reply) => {
        if (intent === 'documents' && reply.startsWith('Какие документы')) return false;
        if (intent === 'contacts' && reply.startsWith('Куда обращаться')) return false;
        if (intent === 'deadline' && reply.startsWith('Сколько ждать')) return false;
        if (intent === 'first-step' && reply.startsWith('Что делать первым')) return false;
        return true;
      }),
    };
  }

  if (intent && !contextTopic) {
    return {
      text: 'Уточните, пожалуйста, о какой ситуации речь: коммунальные услуги, начисления, ремонт дома или отношения с соседями. Тогда я подберу точный порядок действий.',
      quickReplies: ['Нет горячей воды', 'Большая сумма в квитанции', 'Заливают соседи', 'УК не ремонтирует дом'],
    };
  }

  return {
    text: 'Пока не могу уверенно определить вашу ситуацию. Опишите её чуть подробнее: что произошло, какая услуга или проблема, кто отвечает за дом. Или выберите один из частых вопросов ниже.',
    quickReplies: [
      'Нет горячей воды уже три дня',
      'УК не ремонтирует протекающую крышу',
      'Пришёл судебный приказ на долг за ЖКУ',
      'Соседи шумят после 23:00',
      'Как проверить начисления в квитанции?',
    ],
    confidence: 'low',
  };
}

export function topicQuestionHref(topicId: string): string {
  return `topic:${topicId}`;
}
