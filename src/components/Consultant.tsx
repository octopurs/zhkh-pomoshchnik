import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Landmark,
  MessageSquareText,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getTopicById, topics } from '../data/topics';
import { replyToQuery } from '../lib/chatEngine';
import { STORAGE_KEYS, useLocalStorage } from '../lib/storage';
import type { ChatMessage, FollowUpIntent, Topic } from '../types';
import { AppIcon } from './Icon';

interface ConsultantProps {
  pendingQuestion: string | null;
  onPendingHandled: () => void;
  onOpenDocument: (templateId?: string) => void;
  onOpenTopic: (topicId: string) => void;
}

const greeting: ChatMessage = {
  id: 'greeting',
  role: 'assistant',
  text: 'Здравствуйте! Я помощник юриста по вопросам ЖКХ. Опишите ситуацию своими словами — подскажу, что делать, на какие нормы опираться и какие документы подготовить.',
  quickReplies: ['Нет горячей воды уже три дня', 'Соседи шумят после 23:00', 'Как проверить начисления в квитанции?'],
};

let messageCounter = 0;
function createMessageId(prefix: string): string {
  messageCounter += 1;
  return `${prefix}-${Date.now()}-${messageCounter}`;
}

const followUpLabel: Record<FollowUpIntent, string> = {
  documents: 'Что подготовить',
  contacts: 'Куда обращаться',
  deadline: 'Сроки',
  'first-step': 'Первый шаг',
};

function StructuredAnswer({
  topic,
  intent,
  text,
  onOpenDocument,
  onOpenTopic,
}: {
  topic: Topic;
  intent?: FollowUpIntent;
  text?: string;
  onOpenDocument: (templateId?: string) => void;
  onOpenTopic: (topicId: string) => void;
}) {
  if (intent === 'documents') {
    return (
      <div className="answer-structured">
        <div className="answer-label"><FileText size={15} /> Что подготовить</div>
        {text && <p className="answer-lead">{text}</p>}
        <ul className="doc-checklist">
          {topic.documents.map((doc) => (
            <li key={doc}><CheckCircle2 size={16} /> {doc}</li>
          ))}
        </ul>
        <div className="answer-actions">
          {topic.templateId && (
            <button type="button" className="btn btn-primary btn-small" onClick={() => onOpenDocument(topic.templateId)}>
              <FileText size={16} /> Открыть шаблон
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-small" onClick={() => onOpenTopic(topic.id)}>
            Памятка по ситуации
          </button>
        </div>
      </div>
    );
  }

  if (intent === 'contacts') {
    return (
      <div className="answer-structured">
        <div className="answer-label"><Landmark size={15} /> Куда обращаться</div>
        <div className="contact-list">
          {topic.contacts.map((contact) => (
            <div key={contact.name} className="contact-row">
              <strong>{contact.name}</strong>
              <p>{contact.text}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (intent === 'deadline') {
    return (
      <div className="answer-structured">
        <div className="answer-label"><Clock3 size={15} /> Сроки и периоды</div>
        <div className="callout callout-info">
          <p>{topic.deadline}</p>
        </div>
      </div>
    );
  }

  if (intent === 'first-step') {
    const first = topic.steps[0];
    return (
      <div className="answer-structured">
        <div className="answer-label"><Sparkles size={15} /> Первый шаг</div>
        <div className="first-step-card">
          <span className="step-badge">1</span>
          <div>
            <strong>{first.title}</strong>
            <p>{first.text}</p>
          </div>
        </div>
        <div className="answer-actions">
          <button type="button" className="btn btn-ghost btn-small" onClick={() => onOpenTopic(topic.id)}>
            Показать все шаги <ArrowRight size={15} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="answer-structured">
      {topic.emergency && (
        <div className="answer-emergency">
          <AlertTriangle size={18} />
          <p>{topic.emergency}</p>
        </div>
      )}
      <div className="answer-label">Коротко</div>
      <p className="answer-lead">{topic.quickAnswer}</p>

      <div className="answer-label"><CheckCircle2 size={15} /> Порядок действий</div>
      <ol className="answer-steps">
        {topic.steps.map((step, index) => (
          <li key={step.title}>
            <span className="answer-step-num">{index + 1}</span>
            <div>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <details className="norm-details">
        <summary><BookOpen size={16} /> Правовая опора <span>{topic.norms.length}</span></summary>
        <div className="norm-list">
          {topic.norms.map((norm) => (
            <div key={norm.name} className="norm-row">
              <strong>{norm.name}</strong>
              <p>{norm.note}</p>
            </div>
          ))}
        </div>
      </details>

      <div className="answer-actions">
        {topic.templateId && (
          <button type="button" className="btn btn-primary btn-small" onClick={() => onOpenDocument(topic.templateId)}>
            <FileText size={16} /> Составить заявление
          </button>
        )}
        <button type="button" className="btn btn-ghost btn-small" onClick={() => onOpenTopic(topic.id)}>
          Открыть памятку <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function Consultant({ pendingQuestion, onPendingHandled, onOpenDocument, onOpenTopic }: ConsultantProps) {
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>(STORAGE_KEYS.chat, [greeting]);
  const [contextTopicId, setContextTopicId] = useLocalStorage<string>(STORAGE_KEYS.chatContext, '');
  const [input, setInput] = useState('');
  const messagesRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const handledSeedRef = useRef<string | null>(null);

  const submit = useCallback(
    (raw: string) => {
      const question = raw.trim();
      if (!question) return;
      const userMessage: ChatMessage = {
        id: createMessageId('user'),
        role: 'user',
        text: question,
      };
      const reply = replyToQuery(question, contextTopicId || undefined);
      const assistantMessage: ChatMessage = {
        id: createMessageId('assistant'),
        role: 'assistant',
        topicId: reply.topicId,
        intent: reply.intent,
        text: reply.text,
        quickReplies: reply.quickReplies,
      };
      setMessages((previous) => [...previous, userMessage, assistantMessage]);
      if (reply.topicId) setContextTopicId(reply.topicId);
      setInput('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    },
    [contextTopicId, setContextTopicId, setMessages],
  );

  useEffect(() => {
    if (!pendingQuestion || handledSeedRef.current === pendingQuestion) return;
    handledSeedRef.current = pendingQuestion;
    submit(pendingQuestion);
    onPendingHandled();
  }, [pendingQuestion, submit, onPendingHandled]);

  useEffect(() => {
    const container = messagesRef.current;
    if (!container) return;
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === 'assistant') {
      const assistantMessages = container.querySelectorAll<HTMLElement>('.message-assistant');
      const latest = assistantMessages[assistantMessages.length - 1];
      if (latest) {
        const containerTop = container.getBoundingClientRect().top;
        const messageTop = latest.getBoundingClientRect().top;
        container.scrollTop += messageTop - containerTop - 10;
        return;
      }
    }
    container.scrollTop = container.scrollHeight;
  }, [messages]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    submit(input);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit(input);
    }
  };

  const clearChat = () => {
    setMessages([greeting]);
    setContextTopicId('');
    setInput('');
    handledSeedRef.current = null;
    textareaRef.current?.focus();
  };

  const lastAssistantIndex = messages.reduce(
    (lastIndex, message, index) => (message.role === 'assistant' ? index : lastIndex),
    -1,
  );
  const starterTopics = ['hot-water', 'billing', 'flood', 'noise']
    .map((id) => topics.find((topic) => topic.id === id))
    .filter((topic): topic is Topic => Boolean(topic));

  return (
    <div className="page consultant-page">
      <div className="consultant-layout">
        <section className="surface chat-shell" aria-label="Диалог с юридическим помощником">
          <header className="chat-header">
            <div className="chat-identity">
              <span className="chat-avatar"><MessageSquareText size={21} /></span>
              <div>
                <div className="chat-name">Юрист-помощник <span className="online-dot" /></div>
                <div className="chat-status">Отвечает по нормам ЖКХ · на основе знаний приложения</div>
              </div>
            </div>
            <button type="button" className="btn btn-ghost btn-small chat-reset" onClick={clearChat}>
              <RotateCcw size={15} /> Очистить
            </button>
          </header>

          <div className="chat-messages" ref={messagesRef} aria-live="polite">
            {messages.map((message, index) => {
              if (message.role === 'user') {
                return (
                  <div key={message.id} className="message-row message-user">
                    <div className="user-bubble">{message.text}</div>
                  </div>
                );
              }

              const topic = getTopicById(message.topicId);
              const isLastAssistant = index === lastAssistantIndex;
              return (
                <div key={message.id} className="message-row message-assistant">
                  <span className="assistant-avatar" aria-hidden="true"><AppIcon name={topic?.icon ?? 'scale'} size={17} /></span>
                  <div className="assistant-column">
                    <div className="assistant-bubble">
                      {topic ? (
                        <>
                          <div className="answer-topic-head">
                            <span>{topic.category}</span>
                            {message.intent && <em>{followUpLabel[message.intent]}</em>}
                            <h3>{topic.title}</h3>
                          </div>
                          <StructuredAnswer
                            topic={topic}
                            intent={message.intent}
                            text={message.text}
                            onOpenDocument={onOpenDocument}
                            onOpenTopic={onOpenTopic}
                          />
                        </>
                      ) : (
                        <p className="plain-answer">{message.text}</p>
                      )}
                    </div>

                    {isLastAssistant && message.quickReplies && message.quickReplies.length > 0 && (
                      <div className="quick-replies" aria-label="Уточняющие вопросы">
                        {message.quickReplies.map((reply) => (
                          <button key={reply} type="button" className="quick-reply" onClick={() => submit(reply)}>
                            {reply}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <form className="chat-composer" onSubmit={handleSubmit}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                event.target.style.height = 'auto';
                event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Опишите ситуацию простыми словами…"
              aria-label="Ваш вопрос по ЖКХ"
            />
            <button type="submit" className="send-btn" disabled={!input.trim()} aria-label="Отправить вопрос">
              <Send size={18} />
            </button>
            <div className="composer-hint">Enter — отправить · Shift + Enter — новая строка</div>
          </form>
        </section>

        <aside className="consultant-aside">
          <div className="surface aside-card">
            <div className="aside-card-head">
              <h3>Начните с темы</h3>
              <span className="aside-badge">Быстро</span>
            </div>
            <div className="starter-list">
              {starterTopics.map((topic) => (
                <button key={topic.id} type="button" className="starter-btn" onClick={() => submit(topic.sampleQuestions[0])}>
                  <span className="starter-icon"><AppIcon name={topic.icon} size={17} /></span>
                  <span>
                    <strong>{topic.cardTitle}</strong>
                    <small>{topic.sampleQuestions[0]}</small>
                  </span>
                  <ChevronRight size={16} />
                </button>
              ))}
            </div>
          </div>

          <div className="aside-emergency">
            <span className="aside-emergency-icon"><PhoneCall size={18} /></span>
            <div>
              <strong>Если случилась авария</strong>
              <p>Залив, запах газа, обрыв провода — сначала звоните <b>112</b> и в аварийную службу УК.</p>
            </div>
          </div>

          <div className="surface aside-card aside-help">
            <h3><ShieldCheck size={17} /> Как я помогаю</h3>
            <ul>
              <li>Объясняю порядок действий простыми словами</li>
              <li>Опираюсь на ЖК РФ и Правила № 354</li>
              <li>Помогаю подготовить обращение в УК или ГЖИ</li>
            </ul>
            <p className="aside-disclaimer">Ответы носят справочный характер и не заменяют индивидуальную консультацию юриста по вашему делу.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
