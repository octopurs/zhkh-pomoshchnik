export interface PenaltyInput {
  debt: number;
  dueDate: string;
  paymentDate: string;
  keyRate: number;
  debtType: 'jkq' | 'caprep';
  applyRateCap?: boolean;
}

export interface PenaltyResult {
  valid: boolean;
  error?: string;
  daysLate: number;
  penaltyDays: number;
  penalty: number;
  effectiveRate: number;
  rateWasCapped: boolean;
  firstTierDays: number;
  firstTierAmount: number;
  secondTierDays: number;
  secondTierAmount: number;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const RATE_CAP = 9.5;
const RATE_CAP_UNTIL = new Date('2027-01-01T00:00:00');

function parseDate(date: string): Date | null {
  if (!date) return null;
  const parts = date.split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) return null;
  const [year, month, day] = parts;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function daysBetween(start: Date, end: Date): number {
  return Math.floor((end.getTime() - start.getTime()) / MS_PER_DAY);
}

export function calculatePenalty(input: PenaltyInput): PenaltyResult {
  const empty: PenaltyResult = {
    valid: false,
    daysLate: 0,
    penaltyDays: 0,
    penalty: 0,
    effectiveRate: 0,
    rateWasCapped: false,
    firstTierDays: 0,
    firstTierAmount: 0,
    secondTierDays: 0,
    secondTierAmount: 0,
  };

  if (!Number.isFinite(input.debt) || input.debt <= 0) {
    return { ...empty, error: 'Укажите сумму задолженности больше нуля.' };
  }
  if (!Number.isFinite(input.keyRate) || input.keyRate <= 0 || input.keyRate > 100) {
    return { ...empty, error: 'Укажите ключевую ставку от 0 до 100%.' };
  }

  const due = parseDate(input.dueDate);
  const paid = parseDate(input.paymentDate);
  if (!due || !paid) {
    return { ...empty, error: 'Укажите срок оплаты и дату фактической оплаты.' };
  }

  const daysLate = daysBetween(due, paid);
  if (daysLate <= 0) {
    return {
      ...empty,
      valid: true,
      daysLate: Math.max(0, daysLate),
    };
  }

  const isInCapPeriod =
    input.applyRateCap !== false &&
    paid.getTime() >= new Date(Date.UTC(2025, 0, 1)).getTime() &&
    paid.getTime() < RATE_CAP_UNTIL.getTime();
  const effectiveRate = isInCapPeriod ? Math.min(input.keyRate, RATE_CAP) : input.keyRate;
  const rateWasCapped = isInCapPeriod && input.keyRate > RATE_CAP;

  const dailyRate = effectiveRate / 100;
  let firstTierDays = 0;
  let secondTierDays = 0;

  for (let day = 31; day <= daysLate; day += 1) {
    if (input.debtType === 'caprep') {
      firstTierDays += 1;
    } else if (day <= 90) {
      firstTierDays += 1;
    } else {
      secondTierDays += 1;
    }
  }

  const firstTierAmount = (input.debt * dailyRate * firstTierDays) / 300;
  const secondTierAmount =
    input.debtType === 'caprep' ? 0 : (input.debt * dailyRate * secondTierDays) / 130;
  const penalty = firstTierAmount + secondTierAmount;

  return {
    valid: true,
    daysLate,
    penaltyDays: firstTierDays + secondTierDays,
    penalty: Math.round(penalty * 100) / 100,
    effectiveRate,
    rateWasCapped,
    firstTierDays,
    firstTierAmount: Math.round(firstTierAmount * 100) / 100,
    secondTierDays,
    secondTierAmount: Math.round(secondTierAmount * 100) / 100,
  };
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateHuman(value: string): string {
  const parsed = parseDate(value);
  if (!parsed) return '—';
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(parsed);
}
