import { useCallback, useEffect, useState } from 'react';
import { Consultant } from './components/Consultant';
import { Dashboard } from './components/Dashboard';
import { Documents } from './components/Documents';
import { Sidebar } from './components/Sidebar';
import { Situations } from './components/Situations';
import { Topbar } from './components/Topbar';
import { Calculator } from './components/Calculator';
import { docTemplates } from './data/templates';
import type { PageId } from './types';

export default function App() {
  const [page, setPage] = useState<PageId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [page, selectedTopicId, selectedTemplateId]);

  const navigate = useCallback((nextPage: PageId) => {
    if (nextPage === 'situations') setSelectedTopicId(null);
    if (nextPage === 'documents') setSelectedTemplateId(null);
    setPendingQuestion(null);
    setPage(nextPage);
    setMobileOpen(false);
  }, []);

  const openTopic = useCallback((topicId: string | null) => {
    setSelectedTopicId(topicId);
    if (topicId !== null) setPage('situations');
    setMobileOpen(false);
  }, []);

  const openDocument = useCallback((templateId?: string) => {
    setSelectedTemplateId(templateId ?? null);
    setPage('documents');
    setPendingQuestion(null);
    setMobileOpen(false);
  }, []);

  const askQuestion = useCallback((question: string) => {
    setSelectedTopicId(null);
    setSelectedTemplateId(null);
    setPendingQuestion(question);
    setPage('consultant');
    setMobileOpen(false);
  }, []);

  const handlePendingHandled = useCallback(() => {
    setPendingQuestion(null);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        currentPage={page}
        onNavigate={navigate}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="app-main">
        <Topbar page={page} onMenu={() => setMobileOpen(true)} />
        <main className="content">
          {page === 'dashboard' && (
            <Dashboard
              onNavigate={navigate}
              onAsk={askQuestion}
              onOpenTopic={(topicId) => openTopic(topicId)}
              onOpenDocument={openDocument}
              templates={docTemplates}
            />
          )}
          {page === 'consultant' && (
            <Consultant
              pendingQuestion={pendingQuestion}
              onPendingHandled={handlePendingHandled}
              onOpenDocument={openDocument}
              onOpenTopic={(topicId) => openTopic(topicId)}
            />
          )}
          {page === 'situations' && (
            <Situations
              selectedTopicId={selectedTopicId}
              onSelectTopic={openTopic}
              onAsk={askQuestion}
              onOpenDocument={openDocument}
            />
          )}
          {page === 'documents' && (
            <Documents
              selectedTemplateId={selectedTemplateId}
              onSelectTemplate={(templateId) => {
                setSelectedTemplateId(templateId);
                if (templateId === null) setPage('documents');
              }}
            />
          )}
          {page === 'calculator' && (
            <Calculator onAsk={askQuestion} />
          )}
        </main>
        <footer className="app-footer">
          <span>© {new Date().getFullYear()} ПравоДом</span>
          <span>Справочная правовая информация по ЖКХ. Не является индивидуальной юридической консультацией.</span>
        </footer>
      </div>
    </div>
  );
}
