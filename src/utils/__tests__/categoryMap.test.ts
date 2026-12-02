import { describe, expect, it, vi } from 'vitest';
import { TransactionCategory } from '../../types/transaction.ts';
import {
  categoryMap,
  getAllCategories,
  getCategoryMeta,
  isTransactionCategory,
} from '../categoryMap.ts';

describe('Category Map Utility', () => {
  describe('categoryMap', () => {
    it('defines metadata for all 8 standard TransactionCategory values', () => {
      const categoryValues = Object.values(TransactionCategory);
      expect(categoryValues).toHaveLength(8);

      for (const catId of categoryValues) {
        const meta = categoryMap[catId];
        expect(meta).toBeDefined();
        expect(meta.id).toBe(catId);
        expect(typeof meta.name).toBe('string');
        expect(meta.name.length).toBeGreaterThan(0);
        expect(meta.icon).toBeDefined();
        expect(meta.color).toMatch(/^text-/);
        expect(meta.bgColor).toMatch(/^bg-/);
        expect(meta.badgeClass).toContain(meta.color);
        expect(meta.badgeClass).toContain(meta.bgColor);
      }
    });
  });

  describe('getCategoryMeta', () => {
    it('returns the correct metadata for a valid category', () => {
      const meta = getCategoryMeta(TransactionCategory.Food);
      expect(meta.name).toBe('Alimentação');
      expect(meta.id).toBe(TransactionCategory.Food);
    });

    it('throws RangeError for unknown or invalid category numbers', () => {
      expect(() => getCategoryMeta(999)).toThrow(RangeError);
      expect(() => getCategoryMeta(0)).toThrow(RangeError);
      expect(() => getCategoryMeta(-1)).toThrow(RangeError);
    });

    it('falls back to Other metadata when fallback option is enabled', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const meta = getCategoryMeta(999, { fallback: true });

      expect(meta).toBe(categoryMap[TransactionCategory.Other]);
      expect(warnSpy).toHaveBeenCalledTimes(1);

      warnSpy.mockRestore();
    });
  });

  describe('isTransactionCategory', () => {
    it('returns true for valid category numeric values', () => {
      expect(isTransactionCategory(TransactionCategory.Food)).toBe(true);
      expect(isTransactionCategory(TransactionCategory.Other)).toBe(true);
      expect(isTransactionCategory(1)).toBe(true);
      expect(isTransactionCategory(8)).toBe(true);
    });

    it('returns false for invalid category values and non-number types', () => {
      expect(isTransactionCategory(0)).toBe(false);
      expect(isTransactionCategory(9)).toBe(false);
      expect(isTransactionCategory(-1)).toBe(false);
      expect(isTransactionCategory('1')).toBe(false);
      expect(isTransactionCategory(null)).toBe(false);
      expect(isTransactionCategory(undefined)).toBe(false);
      expect(isTransactionCategory({})).toBe(false);
    });
  });

  describe('getAllCategories', () => {
    it('returns an array containing all 8 categories', () => {
      const all = getAllCategories();
      expect(all).toHaveLength(8);
      expect(all.map((c) => c.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });
  });
});
