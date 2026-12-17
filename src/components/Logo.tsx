import { Scale } from 'lucide-react';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo">
      <span className="logo-mark" aria-hidden="true">
        <Scale size={22} strokeWidth={1.9} />
      </span>
      {!compact && (
        <span className="logo-text">
          <strong>ПравоДом</strong>
          <small>юридический помощник по ЖКХ</small>
        </span>
      )}
    </div>
  );
}
