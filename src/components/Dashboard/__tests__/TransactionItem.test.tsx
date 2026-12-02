import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createMockTransaction } from '../../../test/factories.ts';
import { TransactionCategory, TransactionType } from '../../../types/transaction.ts';
import { TransactionItem } from '../TransactionItem.tsx';

describe('TransactionItem Component', () => {
  it('renders income transaction with positive formatted amount and emerald styling', () => {
    const tx = createMockTransaction({
      description: 'Salário Mensal',
      amount: 5400,
      type: TransactionType.Income,
      category: TransactionCategory.Salary,
    });

    render(<TransactionItem transaction={tx} />);

    expect(screen.getByText('Salário Mensal')).toBeInTheDocument();
    expect(screen.getByText('Salário')).toBeInTheDocument();

    const amount = screen.getByTestId('transaction-amount');
    expect(amount).toHaveTextContent('+ R$ 5.400,00');
    expect(amount).toHaveClass('text-emerald-400');
  });

  it('renders expense transaction with negative formatted amount and rose styling', () => {
    const tx = createMockTransaction({
      description: 'Supermercado Mensal',
      amount: 850.5,
      type: TransactionType.Expense,
      category: TransactionCategory.Food,
    });

    render(<TransactionItem transaction={tx} />);

    expect(screen.getByText('Supermercado Mensal')).toBeInTheDocument();
    expect(screen.getByText('Alimentação')).toBeInTheDocument();

    const amount = screen.getByTestId('transaction-amount');
    expect(amount).toHaveTextContent('- R$ 850,50');
    expect(amount).toHaveClass('text-rose-400');
  });

  it('renders zero-amount transaction with neutral zinc styling and unsigned zero', () => {
    const tx = createMockTransaction({
      description: 'Ajuste Zerado',
      amount: 0,
      type: TransactionType.Expense,
    });

    render(<TransactionItem transaction={tx} />);

    const amount = screen.getByTestId('transaction-amount');
    expect(amount).toHaveTextContent('R$ 0,00');
    expect(amount).not.toHaveTextContent(/[+-]/);
    expect(amount).toHaveClass('text-zinc-400');
  });

  it('falls back gracefully to Other category when category is unrecognized', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const tx = createMockTransaction({
      description: 'Gasto Misterioso',
      amount: 50,
      type: TransactionType.Expense,
      // Force an out-of-bounds category
      category: 99 as unknown as TransactionCategory,
    });

    render(<TransactionItem transaction={tx} />);

    expect(screen.getByText('Gasto Misterioso')).toBeInTheDocument();
    expect(screen.getByText('Outros')).toBeInTheDocument();

    warnSpy.mockRestore();
  });

  it('triggers onEdit callback with transaction data when edit button is clicked', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const tx = createMockTransaction({ description: 'Café da Manhã' });

    render(<TransactionItem transaction={tx} onEdit={onEdit} />);

    const editBtn = screen.getByRole('button', { name: /editar café da manhã/i });
    await user.click(editBtn);

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(tx);
  });

  it('triggers onDelete callback with transaction data when delete button is clicked', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const tx = createMockTransaction({ description: 'Almoço' });

    render(<TransactionItem transaction={tx} onDelete={onDelete} />);

    const deleteBtn = screen.getByRole('button', { name: /excluir almoço/i });
    await user.click(deleteBtn);

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(tx);
  });

  it('does not render edit or delete buttons when callbacks are omitted', () => {
    const tx = createMockTransaction({ description: 'Sem ações' });

    render(<TransactionItem transaction={tx} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
