import { Plus, Receipt } from 'lucide-react';
import { useMemo } from 'react';
import type { TransactionResponseDto } from '../../types/transaction.ts';
import { formatDayHeader, toUtcDateKey } from '../../utils/formatters.ts';
import { TransactionItem } from './TransactionItem.tsx';

export interface TransactionFeedProps {
  transactions?: TransactionResponseDto[];
  isLoading?: boolean;
  isError?: boolean;
  onEditTransaction?: (transaction: TransactionResponseDto) => void;
  onDeleteTransaction?: (transaction: TransactionResponseDto) => void;
  onNewTransaction?: () => void;
}

interface DateGroup {
  dateKey: string;
  dateSample: string;
  items: TransactionResponseDto[];
}

export function TransactionFeed({
  transactions,
  isLoading,
  isError,
  onEditTransaction,
  onDeleteTransaction,
  onNewTransaction,
}: TransactionFeedProps) {
  const groups = useMemo(() => {
    if (!transactions || transactions.length === 0) return [];

    // Defensively sort transactions chronologically descending (newest first)
    const sortedTransactions = [...transactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    const groupMap = new Map<string, DateGroup>();
    for (const transaction of sortedTransactions) {
      const dateKey = toUtcDateKey(transaction.date);
      let group = groupMap.get(dateKey);
      if (!group) {
        group = { dateKey, dateSample: transaction.date, items: [] };
        groupMap.set(dateKey, group);
      }
      group.items.push(transaction);
    }

    return Array.from(groupMap.values());
  }, [transactions]);

  if (isLoading) {
    return (
      <section
        data-testid="feed-skeleton"
        aria-label="Carregando transações"
        className="space-y-2.5"
      >
        {[1, 2, 3].map((key) => (
          <div
            key={key}
            className="h-16 bg-zinc-900/40 border border-zinc-800/60 rounded-2xl animate-pulse"
          />
        ))}
      </section>
    );
  }

  if (isError) {
    return (
      <section
        data-testid="feed-error-state"
        aria-label="Erro ao carregar movimentações"
        className="p-6 bg-zinc-900/30 border border-zinc-800/40 rounded-2xl text-center text-zinc-500 text-xs"
      >
        <p>Não foi possível exibir as movimentações deste mês.</p>
      </section>
    );
  }

  if (groups.length === 0) {
    return (
      <section
        data-testid="feed-empty-state"
        aria-label="Nenhuma transação encontrada"
        className="flex flex-col items-center justify-center p-8 bg-zinc-900/40 border border-zinc-800/60 rounded-2xl text-center space-y-3 backdrop-blur"
      >
        <div className="p-3 bg-zinc-800/60 text-zinc-400 rounded-2xl border border-zinc-700/40">
          <Receipt className="w-8 h-8" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-zinc-200">Nenhuma movimentação</p>
          <p className="text-xs text-zinc-400 max-w-xs">Nenhuma transação registrada neste mês.</p>
        </div>
        {onNewTransaction && (
          <button
            type="button"
            onClick={onNewTransaction}
            className="mt-1 flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Nova transação</span>
          </button>
        )}
      </section>
    );
  }

  return (
    <section aria-label="Lista de transações" className="space-y-4">
      {groups.map((group) => (
        <div key={group.dateKey} className="space-y-2">
          <h3 className="text-xs font-semibold text-zinc-400 px-1 select-none">
            {formatDayHeader(group.dateSample)}
          </h3>
          <div className="space-y-2">
            {group.items.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                onEdit={onEditTransaction}
                onDelete={onDeleteTransaction}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
