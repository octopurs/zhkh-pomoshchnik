import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  FileText,
  Info,
  Printer,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { docTemplates, getTemplateById } from '../data/templates';
import { COMMON_DOC_FIELDS } from '../lib/docHelpers';
import { blocksToText, downloadDocx, downloadTextFile, makeDocFilename } from '../lib/docxExport';
import { STORAGE_KEYS, useLocalStorage } from '../lib/storage';
import { toDateInputValue } from '../lib/calc';
import type { DocField, DocTemplate, DocValues } from '../types';
import type { RecentDoc } from './Dashboard';
import { AppIcon } from './Icon';

interface DocumentsProps {
  selectedTemplateId: string | null;
  onSelectTemplate: (templateId: string | null) => void;
}

export function Documents({ selectedTemplateId, onSelectTemplate }: DocumentsProps) {
  const [drafts, setDrafts] = useLocalStorage<Record<string, DocValues>>(STORAGE_KEYS.docDrafts, {});
  const [recentDocs, setRecentDocs] = useLocalStorage<RecentDoc[]>(STORAGE_KEYS.recentDocs, []);
  const selectedTemplate = getTemplateById(selectedTemplateId ?? undefined);

  if (selectedTemplate) {
    return (
      <DocumentEditor
        key={selectedTemplate.id}
        template={selectedTemplate}
        savedValues={drafts[selectedTemplate.id]}
        onBack={() => onSelectTemplate(null)}
        onSave={(values) => setDrafts((previous) => ({ ...previous, [selectedTemplate.id]: values }))}
        onExported={(doc) =>
          setRecentDocs((previous) => [doc, ...previous.filter((item) => item.templateId !== doc.templateId)].slice(0, 8))
        }
      />
    );
  }

  return (
    <div className="page documents-page">
      <div className="page-intro">
        <div>
          <span className="section-kicker">Шаблоны обращений</span>
          <h1>Документы для ЖКХ</h1>
          <p>Выберите шаблон, заполните поля — заявление, жалоба или претензия сформируются в формальном виде. Можно скачать в Word, TXT или распечатать.</p>
        </div>
        <span className="count-badge">{docTemplates.length} шаблонов</span>
      </div>

      <div className="doc-note">
        <Info size={18} />
        <p>Перед подачей проверьте адресата, приложите подтверждающие документы и оставьте себе копию с отметкой о принятии. Черновики сохраняются в вашем браузере.</p>
      </div>

      <div className="templates-grid">
        {docTemplates.map((template) => {
          const hasDraft = Boolean(drafts[template.id]);
          return (
            <button
              key={template.id}
              type="button"
              className="template-card"
              onClick={() => onSelectTemplate(template.id)}
            >
              <div className="template-card-head">
                <span className="topic-icon"><AppIcon name={template.icon} size={22} /></span>
                <div className="template-head-meta">
                  <span className="topic-category">{template.category}</span>
                  {hasDraft && <span className="draft-badge"><Save size={12} /> черновик</span>}
                </div>
              </div>
              <span className="template-doc-type">{template.docType}</span>
              <h2>{template.title}</h2>
              <p>{template.description}</p>
              <div className="template-card-foot">
                <span>{(template.fields.length + COMMON_DOC_FIELDS.length).toString()} полей</span>
                <span className="situation-open">Заполнить <ArrowRight size={15} /></span>
              </div>
            </button>
          );
        })}
      </div>

      {recentDocs.length > 0 && (
        <section className="surface recent-docs-panel">
          <div className="mini-panel-head">
            <h3>Недавно подготовленные документы</h3>
            <FileText size={18} />
          </div>
          <div className="recent-docs-horizontal">
            {recentDocs.slice(0, 4).map((doc) => {
              const template = getTemplateById(doc.templateId);
              return (
                <button
                  key={doc.id}
                  type="button"
                  className="recent-doc"
                  disabled={!template}
                  onClick={() => template && onSelectTemplate(template.id)}
                >
                  <span className="recent-doc-icon"><FileText size={16} /></span>
                  <span>
                    <strong>{doc.title}</strong>
                    <small>{new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(doc.createdAt))}</small>
                  </span>
                  <ArrowRight size={16} />
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function DocumentEditor({
  template,
  savedValues,
  onBack,
  onSave,
  onExported,
}: {
  template: DocTemplate;
  savedValues?: DocValues;
  onBack: () => void;
  onSave: (values: DocValues) => void;
  onExported: (doc: RecentDoc) => void;
}) {
  const today = toDateInputValue(new Date());
  const defaultValues = useMemo(() => {
    const defaults: DocValues = { date: today };
    for (const field of template.fields) {
      if (field.type === 'select' && field.options?.[0]) {
        defaults[field.key] = field.options[0];
      }
    }
    return { ...defaults, ...(savedValues ?? {}) };
  }, [savedValues, template.fields, today]);

  const [values, setValues] = useState<DocValues>(defaultValues);
  const [exportState, setExportState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [exportMessage, setExportMessage] = useState('');

  const recipientField: DocField = {
    key: 'recipient',
    label: template.recipientLabel,
    placeholder: template.recipientPlaceholder,
    wide: true,
  };

  const fields: DocField[] = [
    recipientField,
    ...COMMON_DOC_FIELDS.map((field) => ({
      ...field,
      wide: field.key === 'address' || field.key === 'contact',
    })),
    ...template.fields,
  ];

  const blocks = useMemo(() => template.build(values), [template, values]);
  const filledCount = fields.filter((field) => (values[field.key] ?? '').trim().length > 0).length;
  const progress = Math.round((filledCount / fields.length) * 100);

  const updateField = (key: string, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    onSave(next);
    setExportState('idle');
    setExportMessage('');
  };

  const resetForm = () => {
    const cleared: DocValues = { date: today };
    for (const field of template.fields) {
      if (field.type === 'select' && field.options?.[0]) cleared[field.key] = field.options[0];
    }
    setValues(cleared);
    onSave(cleared);
    setExportState('idle');
    setExportMessage('');
  };

  const handleDownloadDocx = async () => {
    setExportState('loading');
    setExportMessage('');
    try {
      const filename = makeDocFilename(template.shortTitle, values.date);
      await downloadDocx(blocks, filename);
      onExported({
        id: `doc-${Date.now()}`,
        templateId: template.id,
        title: template.shortTitle,
        createdAt: new Date().toISOString(),
      });
      setExportState('done');
      setExportMessage(`Файл «${filename}» подготовлен и скачан.`);
    } catch {
      setExportState('error');
      setExportMessage('Не удалось сформировать файл. Попробуйте ещё раз или воспользуйтесь печатью.');
    }
  };

  const handleDownloadTxt = () => {
    const filename = makeDocFilename(template.shortTitle, values.date).replace(/\.docx$/, '.txt');
    downloadTextFile(blocksToText(blocks), filename);
    setExportState('done');
    setExportMessage(`Текст документа сохранён: «${filename}».`);
  };

  return (
    <div className="page document-editor-page">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={17} /> Все шаблоны
      </button>

      <div className="editor-heading">
        <div>
          <span className="topic-category">{template.category} · {template.docType}</span>
          <h1>{template.title}</h1>
          <p>{template.description}</p>
        </div>
      </div>

      <div className="editor-grid">
        <section className="surface form-panel">
          <div className="form-panel-head">
            <div>
              <h2>Заполните данные</h2>
              <p>Пустые поля останутся пропусками — их можно вписать от руки.</p>
            </div>
            <button type="button" className="btn btn-ghost btn-small" onClick={resetForm}>
              <RotateCcw size={14} /> Сбросить
            </button>
          </div>

          <div className="form-progress">
            <div className="form-progress-bar">
              <span style={{ width: `${progress}%` }} />
            </div>
            <span>{filledCount} из {fields.length} заполнено</span>
          </div>

          <div className="form-grid">
            {fields.map((field) => {
              const id = `field-${field.key}`;
              const wide = field.wide || field.key === 'recipient';
              return (
                <div key={field.key} className={`form-field ${wide ? 'is-wide' : ''}`}>
                  <label htmlFor={id}>{field.label}</label>
                  {field.type === 'textarea' ? (
                    <textarea
                      id={id}
                      value={values[field.key] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(event) => updateField(field.key, event.target.value)}
                      rows={3}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      id={id}
                      value={values[field.key] ?? ''}
                      onChange={(event) => updateField(field.key, event.target.value)}
                    >
                      {field.options?.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={id}
                      type={field.type ?? 'text'}
                      value={values[field.key] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(event) => updateField(field.key, event.target.value)}
                    />
                  )}
                  {field.hint && <small className="field-hint">{field.hint}</small>}
                </div>
              );
            })}
          </div>

          <div className="draft-status">
            <Check size={15} /> Черновик автоматически сохраняется в браузере
          </div>
        </section>

        <section className="preview-panel">
          <div className="preview-toolbar">
            <div className="preview-title">
              <FileText size={18} />
              <span>Предпросмотр документа</span>
            </div>
            <div className="preview-actions">
              <button type="button" className="btn btn-ghost btn-small print-btn" onClick={() => window.print()}>
                <Printer size={15} /> Печать
              </button>
              <button type="button" className="btn btn-ghost btn-small" onClick={handleDownloadTxt}>
                <Download size={15} /> TXT
              </button>
              <button
                type="button"
                className="btn btn-primary btn-small"
                onClick={handleDownloadDocx}
                disabled={exportState === 'loading'}
              >
                <Download size={15} /> {exportState === 'loading' ? 'Формируем…' : 'Скачать Word'}
              </button>
            </div>
          </div>

          {exportMessage && (
            <div className={`export-message ${exportState === 'error' ? 'is-error' : ''}`} role="status">
              {exportState === 'error' ? <Info size={16} /> : <Check size={16} />}
              {exportMessage}
            </div>
          )}

          <div className="paper-wrap">
            <article className="doc-paper" aria-label="Предпросмотр документа">
              {blocks.map((block, index) => (
                <p
                  key={`${block.text}-${index}`}
                  className={`doc-block align-${block.align} ${block.bold ? 'is-bold' : ''} ${block.spaceAfter ? 'has-space' : ''}`}
                >
                  {block.text || '\u00A0'}
                </p>
              ))}
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
