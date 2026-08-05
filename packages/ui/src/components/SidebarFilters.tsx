import React from "react";
import type { GroupByOption } from "../types";

interface SidebarFiltersProps {
  groupBy: GroupByOption;
  onGroupByChange: (option: GroupByOption) => void;
  categories: string[];
  selectedCategories: Set<string>;
  onToggleCategory: (category: string) => void;
  onSelectAllCategories: () => void;
  onDeselectAllCategories: () => void;
  spriteScale: number;
  onScaleChange: (scale: number) => void;
}

export const SidebarFilters: React.FC<SidebarFiltersProps> = ({
  groupBy,
  onGroupByChange,
  categories,
  selectedCategories,
  onToggleCategory,
  onSelectAllCategories,
  onDeselectAllCategories,
  spriteScale,
  onScaleChange,
}) => {
  return (
    <aside className="sidebar-filters">
      <div className="filter-section">
        <h3 className="section-title">📂 Grouping Mode</h3>
        <div className="group-by-options">
          {[
            { id: "category", label: "Category" },
            { id: "type", label: "Sprite Type" },
            { id: "multipartStatus", label: "Multipart Status" },
            { id: "multipartName", label: "Multipart Group" },
            { id: "none", label: "Flat Grid" },
          ].map((option) => (
            <button
              key={option.id}
              className={`group-opt-btn ${groupBy === option.id ? "active" : ""}`}
              onClick={() => onGroupByChange(option.id as GroupByOption)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <h3 className="section-title">🔍 Display Scale</h3>
        <div className="scale-selector">
          {[1, 2, 3, 4].map((scale) => (
            <button
              key={scale}
              className={`scale-btn ${spriteScale === scale ? "active" : ""}`}
              onClick={() => onScaleChange(scale)}
            >
              {scale}x
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <div className="filter-section-header">
          <h3 className="section-title">🏷️ Categories ({categories.length})</h3>
          <div className="category-action-btns">
            <button className="text-action-btn" onClick={onSelectAllCategories}>
              All
            </button>
            <span className="divider">|</span>
            <button className="text-action-btn" onClick={onDeselectAllCategories}>
              None
            </button>
          </div>
        </div>

        <div className="category-pills-list">
          {categories.map((cat) => {
            const isChecked = selectedCategories.has(cat);
            return (
              <button
                key={cat}
                className={`category-pill ${isChecked ? "active" : ""}`}
                onClick={() => onToggleCategory(cat)}
              >
                <span className="checkbox-indicator">{isChecked ? "✓" : "○"}</span>
                <span className="cat-name">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
