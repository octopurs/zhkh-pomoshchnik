import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('ПравоДом — пользовательские сценарии', () => {
  it('открывает главную страницу с основными действиями', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Сложные вопросы ЖКХ/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Задать вопрос/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Составить обращение/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Нет горячей воды').length).toBeGreaterThan(0);
    expect(screen.getByText('Проверка квитанции', { exact: true })).toBeInTheDocument();
  });

  it('консультирует по горячей воде, отвечает на уточнение и открывает шаблон', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Задать вопрос/i }));
    const input = screen.getByLabelText('Ваш вопрос по ЖКХ');
    await user.type(input, 'Нет горячей воды уже третий день{enter}');

    expect(await screen.findByRole('heading', { name: 'Нет горячей воды или она еле тёплая' })).toBeInTheDocument();
    expect(screen.getByText(/приложение № 1 к Правилам № 354/i)).toBeInTheDocument();
    expect(screen.getByText(/Сообщите в аварийную службу УК/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Какие документы подготовить?' }));
    expect(await screen.findByText('Акт проверки качества')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Открыть шаблон/i }));
    expect(await screen.findByRole('heading', { name: 'Заявление о перерасчёте за некачественные коммунальные услуги' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('ФИО заявителя'), 'Иванов Иван Иванович');
    await user.type(screen.getByLabelText('Адрес квартиры'), 'г. Москва, ул. Примерная, д. 1, кв. 10');
    const preview = screen.getByLabelText('Предпросмотр документа');
    expect(preview).toHaveTextContent('Иванов Иван Иванович');
    expect(preview).toHaveTextContent('г. Москва, ул. Примерная, д. 1, кв. 10');
    expect(preview).toHaveTextContent('о перерасчёте размера платы за коммунальные услуги');
  });

  it('ищет и фильтрует ситуации, открывает памятку и возвращается к списку', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByLabelText('Основная навигация');
    await user.click(within(nav).getByRole('button', { name: /Ситуации/ }));

    expect(screen.getByRole('heading', { name: 'Ситуации по ЖКХ' })).toBeInTheDocument();
    const search = screen.getByLabelText('Поиск по ситуациям');
    await user.type(search, 'капремонт');
    expect(screen.getByRole('heading', { name: /Капитальный ремонт/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Нет горячей воды/i })).not.toBeInTheDocument();

    await user.clear(search);
    await user.click(screen.getByRole('button', { name: 'Начисления' }));
    expect(screen.getByRole('heading', { name: /Долг за ЖКУ/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Холодные батареи/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('heading', { name: /Долг за ЖКУ/i }));
    expect(screen.getByRole('heading', { name: /Долг за ЖКУ: могут ли выселить/i })).toBeInTheDocument();
    expect(screen.getByText('ЖК РФ, ст. 155')).toBeInTheDocument();
    expect(screen.getByText(/Возражения на судебный приказ — 10 дней/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Все ситуации/i }));
    expect(screen.getByRole('heading', { name: 'Ситуации по ЖКХ' })).toBeInTheDocument();
  });

  it('рассчитывает пени в калькуляторе и учитывает ограничение ставки', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByLabelText('Основная навигация');
    await user.click(within(nav).getByRole('button', { name: /Калькулятор/ }));

    expect(screen.getByRole('heading', { name: /Калькулятор пени/i })).toBeInTheDocument();
    const debtInput = screen.getByLabelText('Сумма задолженности');
    await user.clear(debtInput);
    await user.type(debtInput, '10000');

    fireEvent.change(screen.getByLabelText('Ключевая ставка ЦБ'), { target: { value: '9.5' } });
    fireEvent.change(screen.getByLabelText('Срок оплаты (по квитанции)'), { target: { value: '2025-01-10' } });
    fireEvent.change(screen.getByLabelText('Дата фактической оплаты'), { target: { value: '2025-04-10' } });

    expect(screen.getAllByText('190,00 ₽').length).toBeGreaterThan(0);
    expect(screen.getByText(/Просрочка 90 дн./)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Ключевая ставка ЦБ'), { target: { value: '16' } });
    expect(screen.getByText('Ограничение 9,5%')).toBeInTheDocument();
    expect(screen.getAllByText('190,00 ₽').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('checkbox'));
    expect(screen.queryByText('Ограничение 9,5%')).not.toBeInTheDocument();
    expect(screen.getAllByText('320,00 ₽').length).toBeGreaterThan(0);
  });

  it('открывает шаблоны документов и переключает на капремонт в калькуляторе', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByLabelText('Основная навигация');

    await user.click(within(nav).getByRole('button', { name: /Документы/ }));
    expect(screen.getByRole('heading', { name: 'Документы для ЖКХ' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Заполнить/i })).toHaveLength(13);

    await user.click(within(nav).getByRole('button', { name: /Калькулятор/ }));
    await user.click(screen.getByRole('button', { name: 'Взнос на капремонт' }));
    fireEvent.change(screen.getByLabelText('Сумма задолженности'), { target: { value: '10000' } });
    fireEvent.change(screen.getByLabelText('Ключевая ставка ЦБ'), { target: { value: '9.5' } });
    fireEvent.change(screen.getByLabelText('Срок оплаты (по квитанции)'), { target: { value: '2025-01-10' } });
    fireEvent.change(screen.getByLabelText('Дата фактической оплаты'), { target: { value: '2025-04-10' } });
    expect(screen.queryByText('Дни 31–90 · 1/300')).not.toBeInTheDocument();
    expect(screen.getByText('С 31-го дня · 1/300')).toBeInTheDocument();
  });
});
