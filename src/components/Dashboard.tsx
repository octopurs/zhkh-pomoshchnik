import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  MessageSquareText,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { topics } from '../data/topics';
import type { DocTemplate, PageId } from '../types';
import { useLocalStorage, STORAGE_KEYS } from '../lib/storage';
import { HeroArt } from './HeroArt';
import { AppIcon } from './Icon';

export interface RecentDoc {
  id: string;
  templateId: string;
  title: string;
  createdAt: string;
}

interface DashboardProps {
  onNavigate: (page: PageId) => void;
  onAsk: (question: string) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenDocument: (templateId?: string) => void;
  templates: DocTemplate[];
}

const quickActions = [
  {
    title: 'Разобрать ситуацию',
    text: 'Опишите проблему простыми словами — получите порядок действий и правовую опору.',
    action: 'Спросить консультанта',
    icon: MessageSquareText,
    tone: 'mint',
    page: 'consultant' as PageId,
  },
  {
    title: 'Составить обращение',
    text: 'Готовый шаблон заявления, жалобы или претензии. Заполните поля — документ сформируется сам.',
    action: 'Открыть шаблоны',
    icon: FileText,
    tone: 'sand',
    page: 'documents' as PageId,
  },
  {
    title: 'Проверить пени',
    text: 'Рассчитайте пени за просрочку оплаты ЖКУ по правилам статьи 155 ЖК РФ.',
    action: 'Перейти к расчёту',
    icon: Sparkles,
    tone: 'peach',
    page: 'calculator' as PageId,
  },
];

const featuredIds = ['hot-water', 'billing', 'flood', 'uk-repair'];

export function Dashboard({ onNavigate, onAsk, onOpenTopic, onOpenDocument, templates }: DashboardProps) {
  const [recentDocs] = useLocalStorage<RecentDoc[]>(STORAGE_KEYS.recentDocs, []);
  const featuredTopics = featuredIds
    .map((id) => topics.find((topic) => topic.id === id))
    .filter((topic): topic is NonNullable<typeof topic> => Boolean(topic));

  return (
    <div className="page dashboard-page">
      <section className="hero-card">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <span className="eyebrow-dot" />
            Ваш правовой помощник по ЖКХ
          </span>
          <h1 aria-label="Сложные вопросы ЖКХ — понятным языком">
            {"Сложные вопросы ЖКХ — ".split('').map((ch, i) => (
              <span className="h1-letter" key={`a-${i}`} aria-hidden="true">{ch === ' ' ? '\u00A0' : ch}</span>
            ))}
            <em>
              {"понятным языком".split('').map((ch, i) => (
                <span className="h1-letter" key={`b-${i}`} aria-hidden="true">{ch === ' ' ? '\u00A0' : ch}</span>
              ))}
            </em>
          </h1>
          <p className="hero-lead">
            Опишите ситуацию: подскажем, что делать, на какие нормы ссылаться и как составить обращение. Без юридического тумана и лишних затрат.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary btn-large" onClick={() => onNavigate('consultant')}>
              Задать вопрос
              <ArrowRight size={18} />
            </button>
            <button type="button" className="btn btn-ghost-light btn-large" onClick={() => onOpenDocument()}>
              Составить обращение
            </button>
          </div>
          <div className="hero-trust">
            <span><Check size={15} /> 11 типовых ситуаций</span>
            <span><Check size={15} /> 6 шаблонов документов</span>
            <span><Check size={15} /> без регистрации</span>
          </div>
        </div>
        <HeroArt />
      </section>

      <section className="quick-actions" aria-label="Быстрые действия">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              className={`quick-card tone-${item.tone}`}
              onClick={() => (item.page === 'documents' ? onOpenDocument() : onNavigate(item.page))}
            >
              <span className="quick-icon"><Icon size={21} /></span>
              <span className="quick-text">
                <strong>{item.title}</strong>
                <small>{item.text}</small>
                <span className="quick-link">{item.action} <ArrowRight size={15} /></span>
              </span>
            </button>
          );
        })}
      </section>

      <div className="dashboard-grid">
        <section className="surface frequent-panel">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Частые ситуации</span>
              <h2>С чего начнём?</h2>
            </div>
            <button type="button" className="text-link" onClick={() => onNavigate('situations')}>
              Все ситуации <ArrowRight size={15} />
            </button>
          </div>

          <div className="frequent-grid">
            {featuredTopics.map((topic) => (
              <button key={topic.id} type="button" className="topic-card" onClick={() => onOpenTopic(topic.id)}>
                <span className="topic-card-top">
                  <span className="topic-icon"><AppIcon name={topic.icon} size={21} /></span>
                  <span className="topic-category">{topic.category}</span>
                </span>
                <strong>{topic.cardTitle}</strong>
                <p>{topic.short}</p>
                <span className="topic-more">Разобрать ситуацию <ArrowUpRight size={15} /></span>
              </button>
            ))}
          </div>

          <div className="hero-chips-row">
            <span className="chips-label">Или спросите сразу:</span>
            <div className="chips">
              {['Нет горячей воды уже три дня', 'Заливают соседи', 'УК не ремонтирует дом'].map((question) => (
                <button key={question} type="button" className="chip chip-ask" onClick={() => onAsk(question)}>
                  {question}
                </button>
              ))}
            </div>
          </div>
        </section>

        <aside className="dashboard-side">
          <div className="emergency-card">
            <span className="emergency-icon"><PhoneCall size={20} /></span>
            <div>
              <span className="emergency-kicker">Экстренная ситуация</span>
              <h3>Заливает или пахнет газом?</h3>
              <p>Звоните <strong>112</strong> и в аварийную службу УК. Не ждите ответа через форму.</p>
            </div>
          </div>

          <div className="surface mini-panel">
            <div className="mini-panel-head">
              <h3>Недавние документы</h3>
              <FileText size={18} />
            </div>
            {recentDocs.length > 0 ? (
              <div className="recent-list">
                {recentDocs.slice(0, 3).map((doc) => {
                  const exists = templates.some((template) => template.id === doc.templateId);
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      className="recent-doc"
                      onClick={() => exists && onOpenDocument(doc.templateId)}
                      disabled={!exists}
                    >
                      <span className="recent-doc-icon"><FileText size={16} /></span>
                      <span>
                        <strong>{doc.title}</strong>
                        <small>{new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(new Date(doc.createdAt))}</small>
                      </span>
                      <ChevronRight size={16} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="empty-mini">
                <p>Здесь появятся документы, которые вы скачаете. Шаблоны уже готовы — осталось заполнить поля.</p>
                <button type="button" className="text-link" onClick={() => onOpenDocument()}>
                  Выбрать шаблон <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>

          <div className="surface mini-panel calm-panel">
            <span className="calm-icon"><ShieldCheck size={20} /></span>
            <div>
              <h3>Ваши данные — только у вас</h3>
              <p>История консультаций, черновики и документы сохраняются в браузере и не отправляются на сервер.</p>
            </div>
          </div>
        </aside>
      </div>

      <section className="how-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Как это работает</span>
            <h2>От вопроса — к готовому документу</h2>
          </div>
        </div>
        <div className="how-grid">
          {[
            { n: '01', title: 'Опишите ситуацию', text: 'Своими словами, без юридических терминов. Консультант распознает тему и задаст уточняющие вопросы.', icon: MessageSquareText },
            { n: '02', title: 'Получите порядок действий', text: 'Короткий ответ, пошаговая инструкция, сроки, инстанции и ссылки на нормы.', icon: Clock3 },
            { n: '03', title: 'Подготовьте обращение', text: 'Заполните форму — документ в формате Word будет готов к печати и подписи.', icon: CheckCircle2 },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.n} className="how-card">
                <span className="how-number">{step.n}</span>
                <span className="how-icon"><Icon size={21} /></span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
