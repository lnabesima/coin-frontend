import { Pencil, Trash2 } from 'lucide-react';
import type { TransactionResponseDto } from '../../types/transaction.ts';
import { getCategoryMeta } from '../../utils/categoryMap.ts';
import { formatCurrency, toCents } from '../../utils/formatters.ts';
import { getAmountColorClass } from './amountStyles.ts';

export interface TransactionItemProps {
  transaction: TransactionResponseDto;
  onEdit?: (transaction: TransactionResponseDto) => void;
  onDelete?: (transaction: TransactionResponseDto) => void;
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const categoryMeta = getCategoryMeta(transaction.category, { fallback: true });
  const Icon = categoryMeta.icon;

  const amountColor = getAmountColorClass(toCents(transaction.signedAmount));

  return (
    <article
      data-testid={`transaction-item-${transaction.id}`}
      className="flex items-center justify-between gap-3 p-3.5 bg-zinc-900/60 hover:bg-zinc-900/90 border border-zinc-800/80 rounded-2xl transition duration-150"
    >
      {/* Category Icon & Details */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`p-2.5 rounded-xl border border-zinc-800/60 shrink-0 ${categoryMeta.bgColor} ${categoryMeta.color}`}
          aria-hidden="true"
        >
          <Icon className="w-5 h-5" />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-zinc-100 truncate" title={transaction.description}>
            {transaction.description}
          </p>
          <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
            <span className="capitalize">{categoryMeta.name}</span>
          </p>
        </div>
      </div>

      {/* Amount & Actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <span
          data-testid="transaction-amount"
          className={`text-sm font-semibold tracking-tight ${amountColor}`}
        >
          {formatCurrency(transaction.signedAmount, { signed: true })}
        </span>

        {(onEdit || onDelete) && (
          <div className="flex items-center gap-1 pl-1 border-l border-zinc-800/80">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(transaction)}
                aria-label={`Editar ${transaction.description}`}
                className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 rounded-lg transition cursor-pointer"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(transaction)}
                aria-label={`Excluir ${transaction.description}`}
                className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
