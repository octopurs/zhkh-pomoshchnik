import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Landmark,
  MessageSquareText,
  PhoneCall,
  Search,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { TOPIC_CATEGORIES, getTopicById, topics } from '../data/topics';
import { normalizeText } from '../lib/chatEngine';
import type { Topic } from '../types';
import { AppIcon } from './Icon';

interface SituationsProps {
  selectedTopicId: string | null;
  onSelectTopic: (topicId: string | null) => void;
  onAsk: (question: string) => void;
  onOpenDocument: (templateId?: string) => void;
}

export function Situations({ selectedTopicId, onSelectTopic, onAsk, onOpenDocument }: SituationsProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('Все');

  const selectedTopic = getTopicById(selectedTopicId ?? undefined);

  const filtered = useMemo(() => {
    const normalizedQuery = normalizeText(query);
    return topics.filter((topic) => {
      const matchesCategory = category === 'Все' || topic.category === category;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      const haystack = normalizeText(
        `${topic.title} ${topic.cardTitle} ${topic.short} ${topic.category} ${topic.keywords.join(' ')}`,
      );
      return haystack.includes(normalizedQuery);
    });
  }, [category, query]);

  if (selectedTopic) {
    return (
      <TopicDetail
        topic={selectedTopic}
        onBack={() => onSelectTopic(null)}
        onAsk={onAsk}
        onOpenDocument={onOpenDocument}
      />
    );
  }

  return (
    <div className="page situations-page">
      <div className="page-intro">
        <div>
          <span className="section-kicker">База знаний</span>
          <h1>Ситуации по ЖКХ</h1>
          <p>Готовые памятки: что происходит, что делать по шагам, на какие нормы ссылаться и какие документы понадобятся.</p>
        </div>
        <span className="count-badge">{topics.length} тем</span>
      </div>

      <div className="situations-toolbar">
        <label className="search-field">
          <Search size={18} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Например: горячая вода, залив, пени, капремонт…"
            aria-label="Поиск по ситуациям"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Очистить поиск">
              <X size={16} />
            </button>
          )}
        </label>
        <div className="filter-pills" role="group" aria-label="Фильтр по категориям">
          {['Все', ...TOPIC_CATEGORIES].map((item) => (
            <button
              key={item}
              type="button"
              className={`filter-pill ${category === item ? 'is-active' : ''}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="situations-grid">
          {filtered.map((topic) => (
            <button key={topic.id} type="button" className="situation-card" onClick={() => onSelectTopic(topic.id)}>
              <div className="situation-card-head">
                <span className="topic-icon"><AppIcon name={topic.icon} size={22} /></span>
                <span className="topic-category">{topic.category}</span>
              </div>
              <h2>{topic.title}</h2>
              <p>{topic.short}</p>
              <div className="situation-card-foot">
                <span><CheckCircle2 size={14} /> {topic.steps.length} шагов</span>
                <span className="situation-open">Открыть <ArrowRight size={15} /></span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="surface empty-state">
          <span className="empty-state-icon"><Search size={24} /></span>
          <h2>Ничего не найдено</h2>
          <p>Попробуйте изменить запрос или выбрать другую категорию. А ещё можно просто описать ситуацию консультанту.</p>
          <div className="empty-actions">
            <button type="button" className="btn btn-primary" onClick={() => { setQuery(''); setCategory('Все'); }}>
              Сбросить фильтры
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => onAsk(query || 'Помогите разобраться с ситуацией по ЖКХ')}>
              <MessageSquareText size={16} /> Спросить консультанта
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TopicDetail({
  topic,
  onBack,
  onAsk,
  onOpenDocument,
}: {
  topic: Topic;
  onBack: () => void;
  onAsk: (question: string) => void;
  onOpenDocument: (templateId?: string) => void;
}) {
  return (
    <div className="page topic-detail-page">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={17} /> Все ситуации
      </button>

      <div className="topic-detail-hero">
        <div>
          <span className="topic-detail-top">
            <span className="topic-icon topic-icon-large"><AppIcon name={topic.icon} size={25} /></span>
            <span className="topic-category">{topic.category}</span>
          </span>
          <h1>{topic.title}</h1>
          <p>{topic.short}</p>
        </div>
        <div className="topic-hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAsk(topic.sampleQuestions[0] ?? `Расскажите подробнее: ${topic.title}`)}
          >
            <MessageSquareText size={17} /> Спросить консультанта
          </button>
          {topic.templateId && (
            <button type="button" className="btn btn-ghost" onClick={() => onOpenDocument(topic.templateId)}>
              <FileText size={17} /> Составить заявление
            </button>
          )}
        </div>
      </div>

      {topic.emergency && (
        <div className="detail-emergency">
          <AlertTriangle size={20} />
          <div>
            <strong>Сначала — безопасность</strong>
            <p>{topic.emergency}</p>
          </div>
        </div>
      )}

      <div className="topic-detail-grid">
        <div className="topic-detail-main">
          <section className="surface detail-card">
            <div className="detail-card-heading">
              <span className="detail-heading-icon"><CheckCircle2 size={19} /></span>
              <div>
                <span className="section-kicker">Пошаговый план</span>
                <h2>Что делать</h2>
              </div>
            </div>
            <div className="plan-list">
              {topic.steps.map((step, index) => (
                <div key={step.title} className="plan-step">
                  <span className="plan-number">{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="detail-two-col">
            <section className="surface detail-card">
              <div className="detail-card-heading compact">
                <span className="detail-heading-icon"><BookOpen size={18} /></span>
                <div>
                  <span className="section-kicker">Правовая опора</span>
                  <h2>На что ссылаться</h2>
                </div>
              </div>
              <div className="norm-cards">
                {topic.norms.map((norm) => (
                  <div key={norm.name} className="norm-card">
                    <strong>{norm.name}</strong>
                    <p>{norm.note}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="surface detail-card">
              <div className="detail-card-heading compact">
                <span className="detail-heading-icon"><FileText size={18} /></span>
                <div>
                  <span className="section-kicker">Доказательства</span>
                  <h2>Что подготовить</h2>
                </div>
              </div>
              <ul className="check-list">
                {topic.documents.map((doc) => (
                  <li key={doc}><CheckCircle2 size={16} /> {doc}</li>
                ))}
              </ul>
              {topic.templateId && (
                <button type="button" className="text-link detail-doc-link" onClick={() => onOpenDocument(topic.templateId)}>
                  Открыть шаблон обращения <ArrowRight size={15} />
                </button>
              )}
            </section>
          </div>
        </div>

        <aside className="topic-detail-aside">
          <section className="surface aside-card">
            <h3><Landmark size={17} /> Куда обращаться</h3>
            <div className="contact-list detail-contacts">
              {topic.contacts.map((contact) => (
                <div key={contact.name} className="contact-row">
                  <strong>{contact.name}</strong>
                  <p>{contact.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="deadline-card">
            <span className="deadline-icon"><Clock3 size={19} /></span>
            <div>
              <h3>Сроки</h3>
              <p>{topic.deadline}</p>
            </div>
          </section>

          <section className="surface aside-card aside-help">
            <h3><PhoneCall size={17} /> Если нужна помощь</h3>
            <p className="aside-text">Опишите ситуацию консультанту — он поможет выбрать последовательность действий и подготовить документ.</p>
            <button
              type="button"
              className="btn btn-ghost btn-small btn-full"
              onClick={() => onAsk(topic.sampleQuestions[0] ?? topic.title)}
            >
              Начать разбор <ChevronRight size={16} />
            </button>
            <p className="aside-disclaimer">Материал носит справочный характер. Для сложного спора с УК или судебного дела может понадобиться индивидуальная консультация юриста.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
