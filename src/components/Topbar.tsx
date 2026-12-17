import { CalendarDays, Menu, ShieldCheck } from 'lucide-react';
import type { PageId } from '../types';

const PAGE_META: Record<PageId, { title: string; section: string }> = {
  dashboard: { title: 'Обзор', section: 'Рабочее пространство' },
  consultant: { title: 'Консультант', section: 'Помощник юриста' },
  situations: { title: 'Ситуации', section: 'База знаний' },
  documents: { title: 'Документы', section: 'Шаблоны обращений' },
  calculator: { title: 'Калькулятор', section: 'Пени и расчёты' },
};

interface TopbarProps {
  page: PageId;
  onMenu: () => void;
}

export function Topbar({ page, onMenu }: TopbarProps) {
  const meta = PAGE_META[page];
  const today = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="mobile-menu-btn" onClick={onMenu} aria-label="Открыть меню">
          <Menu size={22} />
        </button>
        <div>
          <div className="topbar-breadcrumb">{meta.section}</div>
          <div className="topbar-title">{meta.title}</div>
        </div>
      </div>
      <div className="topbar-right">
        <span className="topbar-date">
          <CalendarDays size={16} />
          {today}
        </span>
        <span className="local-badge" title="Данные не отправляются на сервер">
          <ShieldCheck size={15} />
          <span>Данные остаются у вас</span>
        </span>
      </div>
    </header>
  );
}
