// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { calculatePenalty } from './calc';

const base = {
  debt: 10000,
  dueDate: '2025-01-10',
  paymentDate: '2025-02-10',
  keyRate: 9.5,
  debtType: 'jkq' as const,
  applyRateCap: true,
};

describe('calculatePenalty', () => {
  it('не начисляет пени за первые 30 дней просрочки', () => {
    const result = calculatePenalty({ ...base, paymentDate: '2025-02-09' });
    expect(result.valid).toBe(true);
    expect(result.daysLate).toBe(30);
    expect(result.penalty).toBe(0);
  });

  it('начисляет 1/300 с 31-го дня', () => {
    const result = calculatePenalty(base);
    expect(result.daysLate).toBe(31);
    expect(result.firstTierDays).toBe(1);
    expect(result.penalty).toBeCloseTo(3.17, 2);
  });

  it('начисляет 1/300 по 90-й день и 1/130 с 91-го', () => {
    const ninety = calculatePenalty({ ...base, paymentDate: '2025-04-10' });
    expect(ninety.daysLate).toBe(90);
    expect(ninety.firstTierDays).toBe(60);
    expect(ninety.secondTierDays).toBe(0);
    expect(ninety.penalty).toBeCloseTo(190, 2);

    const ninetyOne = calculatePenalty({ ...base, paymentDate: '2025-04-11' });
    expect(ninetyOne.daysLate).toBe(91);
    expect(ninetyOne.firstTierDays).toBe(60);
    expect(ninetyOne.secondTierDays).toBe(1);
    expect(ninetyOne.penalty).toBeCloseTo(197.31, 2);
  });

  it('ограничивает ставку 9,5% в период 2025–2026 годов', () => {
    const result = calculatePenalty({ ...base, keyRate: 16 });
    expect(result.effectiveRate).toBe(9.5);
    expect(result.rateWasCapped).toBe(true);
    expect(result.penalty).toBeCloseTo(3.17, 2);
  });

  it('позволяет отключить ограничение ставки', () => {
    const result = calculatePenalty({ ...base, keyRate: 16, applyRateCap: false });
    expect(result.effectiveRate).toBe(16);
    expect(result.rateWasCapped).toBe(false);
    expect(result.penalty).toBeCloseTo(5.33, 2);
  });

  it('для капремонта применяет 1/300 со дня 31 без перехода на 1/130', () => {
    const result = calculatePenalty({
      ...base,
      debtType: 'caprep',
      paymentDate: '2025-04-21',
    });
    expect(result.daysLate).toBe(101);
    expect(result.firstTierDays).toBe(71);
    expect(result.secondTierDays).toBe(0);
    expect(result.penalty).toBeCloseTo((10000 * 0.095 * 71) / 300, 2);
  });

  it('не начисляет пени при оплате в срок или раньше', () => {
    const result = calculatePenalty({ ...base, paymentDate: '2025-01-10' });
    expect(result.valid).toBe(true);
    expect(result.daysLate).toBe(0);
    expect(result.penalty).toBe(0);
  });

  it('возвращает ошибку при некорректной сумме', () => {
    const result = calculatePenalty({ ...base, debt: 0 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('сумму задолженности');
  });

  it('возвращает ошибку при неверной дате', () => {
    const result = calculatePenalty({ ...base, dueDate: '2025-02-30' });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('дату');
  });
});
