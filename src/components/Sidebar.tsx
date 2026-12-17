import {
  Calculator,
  FileText,
  LayoutDashboard,
  LibraryBig,
  MessageSquareText,
  PhoneCall,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { PageId } from '../types';
import { Logo } from './Logo';

interface SidebarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onClose: () => void;
}

export const NAV_ITEMS: Array<{ id: PageId; label: string; hint: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Обзор', hint: 'Главная', icon: LayoutDashboard },
  { id: 'consultant', label: 'Консультант', hint: 'Разбор ситуации', icon: MessageSquareText },
  { id: 'situations', label: 'Ситуации', hint: 'Памятки и права', icon: LibraryBig },
  { id: 'documents', label: 'Документы', hint: 'Шаблоны обращений', icon: FileText },
  { id: 'calculator', label: 'Калькулятор', hint: 'Расчёт пени', icon: Calculator },
];

export function Sidebar({ currentPage, onNavigate, mobileOpen, onClose }: SidebarProps) {
  const navigate = (page: PageId) => {
    onNavigate(page);
    onClose();
  };

  return (
    <>
      <button
        type="button"
        className={`sidebar-overlay ${mobileOpen ? 'is-visible' : ''}`}
        aria-label="Закрыть меню"
        onClick={onClose}
      />
      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Основная навигация">
        <div className="sidebar-top">
          <Logo />
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Закрыть меню">
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${active ? 'is-active' : ''}`}
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={19} strokeWidth={1.9} />
                <span className="nav-item-text">
                  <strong>{item.label}</strong>
                  <small>{item.hint}</small>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-emergency">
          <span className="sidebar-emergency-icon">
            <PhoneCall size={17} />
          </span>
          <div>
            <strong>Авария прямо сейчас?</strong>
            <p>Звоните 112 или в аварийную службу вашей УК.</p>
          </div>
        </div>

        <div className="sidebar-privacy">
          <ShieldCheck size={16} />
          <span>История и документы хранятся только в вашем браузере</span>
        </div>
        <div className="sidebar-foot">ПравоДом · справочная информация</div>
      </aside>
    </>
  );
}
