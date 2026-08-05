import { useState, useMemo, useEffect } from "react";
import type {
  LoadedSpritesheet,
  Annotation,
  GroupByOption,
  ViewMode,
  MultipartGroup,
} from "./types";
import { loadAllSpritesheets, groupMultipartSprites } from "./utils/spritesheets";
import { Header } from "./components/Header";
import { SidebarFilters } from "./components/SidebarFilters";
import { SpriteCard } from "./components/SpriteCard";
import { SpriteTooltip } from "./components/SpriteTooltip";
import { MultipartViewer } from "./components/MultipartViewer";

export function App() {
  const [spritesheets, setSpritesheets] = useState<LoadedSpritesheet[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<LoadedSpritesheet | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [groupBy, setGroupBy] = useState<GroupByOption>("category");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [spriteScale, setSpriteScale] = useState<number>(2);

  const [hoveredSprite, setHoveredSprite] = useState<Annotation | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());

  // Load all spritesheets on mount
  useEffect(() => {
    const loaded = loadAllSpritesheets();
    setSpritesheets(loaded);
    if (loaded.length > 0) {
      setSelectedSheet(loaded[0]);
    }
  }, []);

  // Update category list when selected sheet changes
  const allCategories = useMemo(() => {
    if (!selectedSheet?.info?.labels) return [];
    const set = new Set<string>();
    selectedSheet.info.labels.forEach((label) => {
      if (label.category) set.add(label.category);
    });
    return Array.from(set).sort();
  }, [selectedSheet]);

  // Reset selected categories when dataset changes
  useEffect(() => {
    if (allCategories.length > 0) {
      setSelectedCategories(new Set(allCategories));
    }
  }, [allCategories]);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const selectAllCategories = () => {
    setSelectedCategories(new Set(allCategories));
  };

  const deselectAllCategories = () => {
    setSelectedCategories(new Set());
  };

  // Filter annotations based on search query and category filters
  const filteredAnnotations = useMemo(() => {
    if (!selectedSheet?.info?.labels) return [];
    const query = searchQuery.trim().toLowerCase();

    return selectedSheet.info.labels.filter((annotation) => {
      // Category filter check
      if (annotation.category && !selectedCategories.has(annotation.category)) {
        return false;
      }

      // Search query check
      if (!query) return true;

      const labelMatch = annotation.label.toLowerCase().includes(query);
      const catMatch = annotation.category.toLowerCase().includes(query);
      const typeMatch = annotation.type.toLowerCase().includes(query);
      const multipartMatch =
        annotation.multipart?.multipartName?.toLowerCase().includes(query) ?? false;

      return labelMatch || catMatch || typeMatch || multipartMatch;
    });
  }, [selectedSheet, searchQuery, selectedCategories]);

  // Group annotations according to groupBy setting
  const groupedAnnotations = useMemo(() => {
    if (groupBy === "none") {
      return [{ groupName: "All Sprites", sprites: filteredAnnotations }];
    }

    const map = new Map<string, Annotation[]>();

    for (const sprite of filteredAnnotations) {
      let key = "Unassigned";

      if (groupBy === "category") {
        key = sprite.category || "Uncategorized";
      } else if (groupBy === "type") {
        key = sprite.type || "Other";
      } else if (groupBy === "multipartName") {
        key = sprite.multipart?.multipartName
          ? `🧩 ${sprite.multipart.multipartName}`
          : "Single Sprites (No Multipart)";
      } else if (groupBy === "multipartStatus") {
        key = sprite.multipart ? "🧩 Multipart Sprites" : "🖼️ Single Sprites";
      }

      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(sprite);
    }

    const groups: { groupName: string; sprites: Annotation[] }[] = [];
    for (const [groupName, sprites] of map.entries()) {
      groups.push({ groupName, sprites });
    }

    return groups.sort((a, b) => a.groupName.localeCompare(b.groupName));
  }, [filteredAnnotations, groupBy]);

  // Group multipart assemblies
  const multipartGroups = useMemo<MultipartGroup[]>(() => {
    return groupMultipartSprites(filteredAnnotations);
  }, [filteredAnnotations]);

  // Active highlighted group name for connected multipart hover highlighting
  const activeMultipartName = hoveredSprite?.multipart?.multipartName;

  return (
    <div className="app-container">
      <Header
        spritesheets={spritesheets}
        selectedSheet={selectedSheet}
        onSelectSheet={setSelectedSheet}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalSpritesCount={filteredAnnotations.length}
        multipartGroupCount={multipartGroups.length}
      />

      <div className="app-main-layout">
        <SidebarFilters
          groupBy={groupBy}
          onGroupByChange={setGroupBy}
          categories={allCategories}
          selectedCategories={selectedCategories}
          onToggleCategory={toggleCategory}
          onSelectAllCategories={selectAllCategories}
          onDeselectAllCategories={deselectAllCategories}
          spriteScale={spriteScale}
          onScaleChange={setSpriteScale}
        />

        <main className="content-area">
          {viewMode === "grid" ? (
            <div className="grid-view-container">
              {groupedAnnotations.length === 0 || filteredAnnotations.length === 0 ? (
                <div className="no-results">
                  <h3>No sprites match your search or filter criteria.</h3>
                  <p>Try resetting categories or clearing your search input.</p>
                </div>
              ) : (
                groupedAnnotations.map((group) => (
                  <section key={group.groupName} className="sprite-group-section">
                    <div className="group-section-header">
                      <h2 className="group-title">{group.groupName}</h2>
                      <span className="group-count-badge">{group.sprites.length} sprites</span>
                    </div>

                    <div className="sprite-grid">
                      {group.sprites.map((sprite) => {
                        const isHovered = hoveredSprite === sprite;
                        const isHighlighted =
                          Boolean(activeMultipartName) &&
                          sprite.multipart?.multipartName === activeMultipartName;

                        return (
                          <SpriteCard
                            key={`${sprite.position.x}-${sprite.position.y}-${sprite.label}`}
                            annotation={sprite}
                            imageUrl={selectedSheet?.imageUrl || ""}
                            size={selectedSheet?.info.size || 16}
                            margin={selectedSheet?.info.margin || 1}
                            scale={spriteScale}
                            isHovered={isHovered}
                            isHighlighted={isHighlighted}
                            onMouseEnter={() => setHoveredSprite(sprite)}
                            onMouseLeave={() => setHoveredSprite(null)}
                          />
                        );
                      })}
                    </div>
                  </section>
                ))
              )}
            </div>
          ) : (
            <div className="multipart-view-container">
              <MultipartViewer
                groups={multipartGroups}
                imageUrl={selectedSheet?.imageUrl || ""}
                size={selectedSheet?.info.size || 16}
                margin={selectedSheet?.info.margin || 1}
                onHoverSprite={setHoveredSprite}
              />
            </div>
          )}
        </main>

        <aside className="inspector-sidebar">
          <h3 className="sidebar-header-title">🔍 Inspector & Metadata</h3>
          <SpriteTooltip
            annotation={hoveredSprite}
            imageUrl={selectedSheet?.imageUrl || ""}
            size={selectedSheet?.info.size || 16}
            margin={selectedSheet?.info.margin || 1}
            allAnnotations={selectedSheet?.info?.labels || []}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
