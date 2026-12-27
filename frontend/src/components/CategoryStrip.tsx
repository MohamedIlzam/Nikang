"use client";

import { CATEGORIES } from "@/data/mockData";
import { usePreferences } from "@/context/PreferencesContext";
import { getCategoryLabel } from "@/i18n/translations";
import type { CategoryId } from "@/types/marketplace";

export interface CategoryStripProps {
  readonly selectedCategory: CategoryId;
  readonly onSelectCategory: (category: CategoryId) => void;
}

export function CategoryStrip({
  selectedCategory,
  onSelectCategory,
}: CategoryStripProps) {
  const { copy, language } = usePreferences();

  return (
    <section
      aria-label="Browse categories"
      className="max-w-7xl mx-auto px-4 md:px-6 pt-5 md:pt-7 pb-3"
    >
      <div className="hidden md:flex items-center justify-between mb-3">
        <h2 className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
          {copy.exploreCategories}
        </h2>
        <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
          {CATEGORIES.length - 1} categories · All free
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        {CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(category.id)}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full font-body text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                isSelected
                  ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm"
                  : "bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/80 dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
              }`}
            >
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                {category.icon}
              </span>
              <span>{getCategoryLabel(category.id, language)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
