import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Info,
  Percent,
  ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  calculatePenalty,
  formatDateHuman,
  formatMoney,
  toDateInputValue,
} from '../lib/calc';

interface CalculatorProps {
  onAsk: (question: string) => void;
}

function getDefaultDates(): { dueDate: string; paymentDate: string } {
  const now = new Date();
  const oneDay = 24 * 60 * 60 * 1000;
  let due = new Date(now.getFullYear(), now.getMonth() - 1, 10);
  if ((now.getTime() - due.getTime()) / oneDay <= 30) {
    due = new Date(now.getFullYear(), now.getMonth() - 2, 10);
  }
  return { dueDate: toDateInputValue(due), paymentDate: toDateInputValue(now) };
}

export function Calculator({ onAsk }: CalculatorProps) {
  const defaults = useMemo(getDefaultDates, []);
  const [debtType, setDebtType] = useState<'jkq' | 'caprep'>('jkq');
  const [debt, setDebt] = useState('18450');
  const [dueDate, setDueDate] = useState(defaults.dueDate);
  const [paymentDate, setPaymentDate] = useState(defaults.paymentDate);
  const [keyRate, setKeyRate] = useState('16');
  const [applyRateCap, setApplyRateCap] = useState(true);

  const result = useMemo(
    () =>
      calculatePenalty({
        debt: Number(debt.replace(',', '.')),
        dueDate,
        paymentDate,
        keyRate: Number(keyRate.replace(',', '.')),
        debtType,
        applyRateCap,
      }),
    [applyRateCap, debt, debtType, dueDate, keyRate, paymentDate],
  );

  const resetExample = () => {
    setDebtType('jkq');
    setDebt('18450');
    setDueDate(defaults.dueDate);
    setPaymentDate(defaults.paymentDate);
    setKeyRate('16');
    setApplyRateCap(true);
  };

  const rateDisplay = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(result.effectiveRate);
  const isCaprep = debtType === 'caprep';

  return (
    <div className="page calculator-page">
      <div className="page-intro">
        <div>
          <span className="section-kicker">Расчёт пени</span>
          <h1>Калькулятор пени за долг по ЖКУ</h1>
          <p>Рассчитайте пени за просрочку оплаты жилищно-коммунальных услуг или взноса на капитальный ремонт по правилам статьи 155 ЖК РФ.</p>
        </div>
        <span className="count-badge">Обновляется сразу</span>
      </div>

      <div className="calculator-layout">
        <section className="surface calc-form-card">
          <div className="form-panel-head">
            <div>
              <h2>Параметры задолженности</h2>
              <p>Заполните поля — расчёт обновится автоматически.</p>
            </div>
            <button type="button" className="btn btn-ghost btn-small" onClick={resetExample}>
              Сбросить
            </button>
          </div>

          <div className="calc-section">
            <span className="calc-label">Тип задолженности</span>
            <div className="segmented-control" role="group" aria-label="Тип задолженности">
              <button
                type="button"
                className={debtType === 'jkq' ? 'is-active' : ''}
                onClick={() => setDebtType('jkq')}
              >
                ЖКУ
              </button>
              <button
                type="button"
                className={debtType === 'caprep' ? 'is-active' : ''}
                onClick={() => setDebtType('caprep')}
              >
                Взнос на капремонт
              </button>
            </div>
          </div>

          <div className="calc-fields">
            <div className="form-field">
              <label htmlFor="debt-amount">Сумма задолженности</label>
              <div className="input-affix">
                <input
                  id="debt-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={debt}
                  onChange={(event) => setDebt(event.target.value)}
                />
                <span>₽</span>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="key-rate">Ключевая ставка ЦБ</label>
              <div className="input-affix">
                <input
                  id="key-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={keyRate}
                  onChange={(event) => setKeyRate(event.target.value)}
                />
                <span>%</span>
              </div>
              <small className="field-hint">Ставка на день фактической оплаты</small>
            </div>

            <div className="form-field">
              <label htmlFor="due-date">Срок оплаты (по квитанции)</label>
              <input
                id="due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
              <small className="field-hint">Обычно до 10-го числа следующего месяца</small>
            </div>

            <div className="form-field">
              <label htmlFor="payment-date">Дата фактической оплаты</label>
              <input
                id="payment-date"
                type="date"
                value={paymentDate}
                onChange={(event) => setPaymentDate(event.target.value)}
              />
              <small className="field-hint">Или предполагаемая дата погашения</small>
            </div>
          </div>

          <label className="checkbox-card">
            <input
              type="checkbox"
              checked={applyRateCap}
              onChange={(event) => setApplyRateCap(event.target.checked)}
            />
            <span className="checkbox-visual"><CheckCircle2 size={15} /></span>
            <span className="checkbox-text">
              <strong>Применить ограничение ставки 9,5%</strong>
              <small>В 2025–2026 годах пени рассчитывают исходя из наименьшей ставки: 9,5% (на 27.02.2022) или ставки на день оплаты.</small>
            </span>
          </label>

          <div className="calc-legal-note">
            <Info size={17} />
            <p>
              Расчёт справочный. Если договором управления или решением общего собрания установлен иной срок оплаты, укажите его. Для точной проверки долга запросите детализацию в УК или расчётном центре.
            </p>
          </div>
        </section>

        <div className="calc-result-column">
          <section className="calc-result-card" aria-live="polite">
            <div className="result-top">
              <div>
                <span className="result-kicker">Результат расчёта</span>
                <h2>Пени к уплате</h2>
              </div>
              <span className="result-icon"><Percent size={21} /></span>
            </div>

            {!result.valid ? (
              <div className="result-error">
                <AlertCircle size={19} />
                <p>{result.error}</p>
              </div>
            ) : result.daysLate <= 0 ? (
              <div className="result-zero">
                <span><CheckCircle2 size={28} /></span>
                <h3>Просрочки нет</h3>
                <p>Оплата поступила в срок или раньше. Пени не начисляются.</p>
              </div>
            ) : (
              <>
                <div className="result-amount">
                  <strong>{formatMoney(result.penalty)} ₽</strong>
                  <span>при сумме долга {formatMoney(Number(debt.replace(',', '.')))} ₽</span>
                </div>

                <div className="result-badges">
                  <span className="result-badge"><Clock3 size={14} /> Просрочка {result.daysLate} дн.</span>
                  <span className="result-badge"><Percent size={14} /> Ставка {rateDisplay}%</span>
                  {result.rateWasCapped && (
                    <span className="result-badge badge-accent"><ShieldCheck size={14} /> Ограничение 9,5%</span>
                  )}
                </div>

                <div className="result-breakdown">
                  <div className="breakdown-row">
                    <span>Период просрочки</span>
                    <strong>{result.daysLate} дн.</strong>
                  </div>
                  <div className="breakdown-sub">
                    с {formatDateHuman(dueDate)} по {formatDateHuman(paymentDate)}
                  </div>

                  <div className="breakdown-row">
                    <span>Первые 30 дней</span>
                    <strong>0,00 ₽</strong>
                  </div>
                  <div className="breakdown-sub">пени не начисляются</div>

                  {isCaprep ? (
                    <>
                      <div className="breakdown-row">
                        <span>С 31-го дня · 1/300</span>
                        <strong>{formatMoney(result.firstTierAmount)} ₽</strong>
                      </div>
                      <div className="breakdown-sub">{result.firstTierDays} дн. · {formatMoney(Number(debt.replace(',', '.')))} × {rateDisplay}% / 300 × {result.firstTierDays}</div>
                    </>
                  ) : (
                    <>
                      <div className="breakdown-row">
                        <span>Дни 31–90 · 1/300</span>
                        <strong>{formatMoney(result.firstTierAmount)} ₽</strong>
                      </div>
                      <div className="breakdown-sub">{result.firstTierDays} дн. · {formatMoney(Number(debt.replace(',', '.')))} × {rateDisplay}% / 300 × {result.firstTierDays}</div>

                      <div className="breakdown-row">
                        <span>С 91-го дня · 1/130</span>
                        <strong>{formatMoney(result.secondTierAmount)} ₽</strong>
                      </div>
                      <div className="breakdown-sub">
                        {result.secondTierDays > 0
                          ? `${result.secondTierDays} дн. · ${formatMoney(Number(debt.replace(',', '.')))} × ${rateDisplay}% / 130 × ${result.secondTierDays}`
                          : 'начнёт действовать после 90 дней просрочки'}
                      </div>
                    </>
                  )}

                  <div className="breakdown-total">
                    <span>Итого пени</span>
                    <strong>{formatMoney(result.penalty)} ₽</strong>
                  </div>
                </div>

                {result.rateWasCapped && (
                  <div className="cap-note">
                    <ShieldCheck size={16} />
                    <p>Вы указали ставку выше 9,5%, но для периода 2025–2026 годов применено ограничение. Расчёт выполнен по ставке 9,5%.</p>
                  </div>
                )}
              </>
            )}

            <div className="result-legal">
              {isCaprep ? 'ч. 14.1 ст. 155 ЖК РФ' : 'ч. 14 ст. 155 ЖК РФ'}
              {' · '}
              {isCaprep ? 'пени с 31-го дня по 1/300 ставки' : '1/300 — с 31-го по 90-й день, 1/130 — с 91-го дня'}
            </div>
          </section>

          <section className="calc-help-card">
            <div className="calc-help-icon"><Info size={18} /></div>
            <div>
              <h3>Долг уже в суде?</h3>
              <p>Если пришёл судебный приказ или иск, у вас есть ограниченный срок на возражения. Разберём порядок действий.</p>
              <button
                type="button"
                className="text-link"
                onClick={() => onAsk('Пришёл судебный приказ на долг за ЖКУ. Что делать?')}
              >
                Спросить консультанта <ArrowRight size={15} />
              </button>
            </div>
          </section>
        </div>
      </div>

      <div className="calc-notes-grid">
        <div className="surface calc-note">
          <span className="calc-note-icon"><Clock3 size={19} /></span>
          <h3>Когда возникает просрочка</h3>
          <p>Плата вносится до 10-го числа месяца, следующего за истекшим, если договором управления не установлен другой срок (ч. 1 ст. 155 ЖК РФ).</p>
        </div>
        <div className="surface calc-note">
          <span className="calc-note-icon"><ShieldCheck size={19} /></span>
          <h3>Первые 30 дней — без пеней</h3>
          <p>Для граждан пени начинают начисляться с 31-го дня просрочки. До этого срока неустойка не взимается.</p>
        </div>
        <div className="surface calc-note">
          <span className="calc-note-icon"><Percent size={19} /></span>
          <h3>Ставка 9,5% в 2025–2026 годах</h3>
          <p>Постановление Правительства РФ № 329 от 18.03.2025 ограничивает ставку для расчёта пеней: применяется наименьшая из 9,5% и ставки на день оплаты.</p>
        </div>
      </div>
    </div>
  );
}
