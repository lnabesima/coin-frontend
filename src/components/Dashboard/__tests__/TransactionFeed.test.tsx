import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createMockTransaction } from '../../../test/factories.ts';
import { TransactionCategory, TransactionType } from '../../../types/transaction.ts';
import { TransactionFeed } from '../TransactionFeed.tsx';

describe('TransactionFeed Component', () => {
  it('renders skeleton loading placeholders when isLoading is true', () => {
    render(<TransactionFeed isLoading={true} />);

    expect(screen.getByTestId('feed-skeleton')).toBeInTheDocument();
  });

  it('renders error state when isError is true', () => {
    render(<TransactionFeed isError={true} />);

    expect(screen.getByTestId('feed-error-state')).toBeInTheDocument();
    expect(screen.getByText(/não foi possível exibir as movimentações/i)).toBeInTheDocument();
  });

  it('prioritizes loading over error and error over empty or stale states', () => {
    const { rerender } = render(
      <TransactionFeed isLoading={true} isError={true} transactions={[]} />,
    );

    expect(screen.getByTestId('feed-skeleton')).toBeInTheDocument();
    expect(screen.queryByTestId('feed-error-state')).not.toBeInTheDocument();
    expect(screen.queryByTestId('feed-empty-state')).not.toBeInTheDocument();

    rerender(<TransactionFeed isLoading={false} isError={true} transactions={[]} />);

    expect(screen.getByTestId('feed-error-state')).toBeInTheDocument();
    expect(screen.queryByTestId('feed-empty-state')).not.toBeInTheDocument();
  });

  it('renders empty state when transactions is empty', () => {
    render(<TransactionFeed transactions={[]} />);

    expect(screen.getByTestId('feed-empty-state')).toBeInTheDocument();
    expect(screen.getByText('Nenhuma movimentação')).toBeInTheDocument();
  });

  it('calls onNewTransaction callback when clicking new transaction button in empty state', async () => {
    const user = userEvent.setup();
    const onNewTransaction = vi.fn();

    render(<TransactionFeed transactions={[]} onNewTransaction={onNewTransaction} />);

    const newBtn = screen.getByRole('button', { name: /nova transação/i });
    await user.click(newBtn);

    expect(onNewTransaction).toHaveBeenCalledTimes(1);
  });

  it('groups transactions by day and sorts them descending by date', () => {
    const txOlder = createMockTransaction({
      id: 'tx-1',
      description: 'Café da Manhã',
      date: '2026-10-10T08:00:00.000Z',
    });
    const txNewer = createMockTransaction({
      id: 'tx-2',
      description: 'Jantar Romântico',
      date: '2026-10-15T20:00:00.000Z',
    });
    const txSameDay = createMockTransaction({
      id: 'tx-3',
      description: 'Supermercado',
      date: '2026-10-15T12:00:00.000Z',
    });

    // Pass unsorted
    render(<TransactionFeed transactions={[txOlder, txNewer, txSameDay]} />);

    // 15 de outubro should appear before 10 de outubro
    const headers = screen.getAllByRole('heading', { level: 3 });
    expect(headers).toHaveLength(2);
    expect(headers[0]).toHaveTextContent('15 de outubro de 2026');
    expect(headers[1]).toHaveTextContent('10 de outubro de 2026');

    // Verify group membership and descending intra-day order (20:00 before 12:00)
    const oct15Group = headers[0].parentElement!;
    const oct15Items = within(oct15Group).getAllByRole('article');
    expect(oct15Items).toHaveLength(2);
    expect(oct15Items[0]).toHaveTextContent('Jantar Romântico');
    expect(oct15Items[1]).toHaveTextContent('Supermercado');
    expect(within(oct15Group).queryByText('Café da Manhã')).not.toBeInTheDocument();

    const oct10Group = headers[1].parentElement!;
    const oct10Items = within(oct10Group).getAllByRole('article');
    expect(oct10Items).toHaveLength(1);
    expect(oct10Items[0]).toHaveTextContent('Café da Manhã');
  });

  it('groups timezone-offset timestamps by their UTC calendar day matching headers', () => {
    const txLateLocal = createMockTransaction({
      id: 'tx-offset',
      description: 'Lanche Madrugada',
      // 23:00 in -03:00 is 02:00 UTC the next day (2026-10-16)
      date: '2026-10-15T23:00:00-03:00',
    });
    const txUtcNextDay = createMockTransaction({
      id: 'tx-utc',
      description: 'Almoço UTC',
      date: '2026-10-16T12:00:00Z',
    });

    render(<TransactionFeed transactions={[txLateLocal, txUtcNextDay]} />);

    const headers = screen.getAllByRole('heading', { level: 3 });
    expect(headers).toHaveLength(1);
    expect(headers[0]).toHaveTextContent('16 de outubro de 2026');

    const oct16Items = within(headers[0].parentElement!).getAllByRole('article');
    expect(oct16Items).toHaveLength(2);
    expect(oct16Items[0]).toHaveTextContent('Almoço UTC');
    expect(oct16Items[1]).toHaveTextContent('Lanche Madrugada');
  });

  it('delegates edit and delete callbacks to individual transaction items', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const tx = createMockTransaction({
      id: 'tx-1',
      description: 'Combustível',
      category: TransactionCategory.Transportation,
      amount: 200,
      type: TransactionType.Expense,
      date: '2026-10-12T14:00:00.000Z',
    });

    render(
      <TransactionFeed
        transactions={[tx]}
        onEditTransaction={onEdit}
        onDeleteTransaction={onDelete}
      />,
    );

    const editBtn = screen.getByRole('button', { name: /editar combustível/i });
    await user.click(editBtn);
    expect(onEdit).toHaveBeenCalledWith(tx);

    const deleteBtn = screen.getByRole('button', { name: /excluir combustível/i });
    await user.click(deleteBtn);
    expect(onDelete).toHaveBeenCalledWith(tx);
  });
});
