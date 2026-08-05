import React from "react";
import type { LoadedSpritesheet, ViewMode } from "../types";

interface HeaderProps {
  spritesheets: LoadedSpritesheet[];
  selectedSheet: LoadedSpritesheet | null;
  onSelectSheet: (sheet: LoadedSpritesheet) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalSpritesCount: number;
  multipartGroupCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  spritesheets,
  selectedSheet,
  onSelectSheet,
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  totalSpritesCount,
  multipartGroupCount,
}) => {
  return (
    <header className="app-header">
      <div className="header-top">
        <div className="app-branding">
          <div className="logo-icon">🗺️</div>
          <div>
            <h1 className="app-title">Spritesheet Label Inspector</h1>
            <p className="app-subtitle">Interactive annotation & multipart visualizer</p>
          </div>
        </div>

        <div className="dataset-selector-box">
          <label htmlFor="spritesheet-select" className="selector-label">
            Spritesheet Dataset:
          </label>
          <select
            id="spritesheet-select"
            className="styled-select"
            value={selectedSheet?.id || ""}
            onChange={(e) => {
              const sheet = spritesheets.find((s) => s.id === e.target.value);
              if (sheet) onSelectSheet(sheet);
            }}
          >
            {spritesheets.map((sheet) => (
              <option key={sheet.id} value={sheet.id}>
                {sheet.displayName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="header-controls">
        <div className="view-mode-tabs">
          <button
            className={`tab-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => onViewModeChange("grid")}
          >
            <span className="tab-icon">▦</span> Grid View ({totalSpritesCount})
          </button>
          <button
            className={`tab-btn ${viewMode === "multipart" ? "active" : ""}`}
            onClick={() => onViewModeChange("multipart")}
          >
            <span className="tab-icon">🧩</span> Multipart Assemblies ({multipartGroupCount})
          </button>
        </div>

        <div className="search-bar-container">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search label, category, type, or multipart name..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => onSearchChange("")}>
              ✕
            </button>
          )}
        </div>

        {selectedSheet && (
          <div className="stats-pills">
            <span className="stat-pill">
              <strong>Tile Size:</strong> {selectedSheet.info.size}px
            </span>
            <span className="stat-pill">
              <strong>Margin:</strong> {selectedSheet.info.margin}px
            </span>
          </div>
        )}
      </div>
    </header>
  );
};
