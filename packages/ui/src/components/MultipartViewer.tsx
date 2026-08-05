import React, { useEffect, useRef } from "react";
import type { MultipartGroup, Annotation } from "../types";

interface MultipartViewerProps {
  groups: MultipartGroup[];
  imageUrl: string;
  size: number;
  margin: number;
  onHoverSprite?: (sprite: Annotation | null) => void;
}

interface AssemblyCanvasProps {
  group: MultipartGroup;
  imageUrl: string;
  size: number;
  margin: number;
  scale?: number;
}

const AssemblyCanvas: React.FC<AssemblyCanvasProps> = ({
  group,
  imageUrl,
  size,
  margin,
  scale = 3,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isHorizontal = group.orientation === "horizontal";
  const count = group.sprites.length;

  const canvasWidth = isHorizontal ? size * scale * count : size * scale;
  const canvasHeight = isHorizontal ? size * scale : size * scale * count;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;

    img.onload = () => {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      group.sprites.forEach((sprite, index) => {
        const sx = sprite.position.x * (size + margin);
        const sy = sprite.position.y * (size + margin);

        const dx = isHorizontal ? index * size * scale : 0;
        const dy = isHorizontal ? 0 : index * size * scale;

        ctx.drawImage(img, sx, sy, size, size, dx, dy, size * scale, size * scale);
      });
    };
  }, [group, imageUrl, size, margin, scale, isHorizontal, count, canvasWidth, canvasHeight]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      className="assembly-canvas"
    />
  );
};

export const MultipartViewer: React.FC<MultipartViewerProps> = ({
  groups,
  imageUrl,
  size,
  margin,
  onHoverSprite,
}) => {
  if (groups.length === 0) {
    return (
      <div className="empty-assembly-state">
        <p>No multipart sprites found in this dataset or search filter.</p>
      </div>
    );
  }

  return (
    <div className="multipart-assembly-grid">
      {groups.map((group) => (
        <div key={group.multipartName} className="assembly-card">
          <div className="assembly-header">
            <h4 className="assembly-title">{group.multipartName}</h4>
            <div className="assembly-badges">
              <span className="badge badge-category">{group.category}</span>
              <span className="badge badge-type">{group.type}</span>
              <span className="badge badge-orientation">
                {group.orientation || "auto"} ({group.sprites.length} parts)
              </span>
            </div>
          </div>

          <div className="assembly-preview-area">
            <div className="assembled-composite">
              <AssemblyCanvas
                group={group}
                imageUrl={imageUrl}
                size={size}
                margin={margin}
                scale={3}
              />
            </div>
          </div>

          <div className="assembly-parts-list">
            <span className="parts-label">Constituent Parts:</span>
            <div className="parts-flex">
              {group.sprites.map((sprite) => (
                <div
                  key={`${sprite.position.x}-${sprite.position.y}`}
                  className="part-chip"
                  onMouseEnter={() => onHoverSprite?.(sprite)}
                  onMouseLeave={() => onHoverSprite?.(null)}
                >
                  <span className="part-label">{sprite.label}</span>
                  <span className="part-pos">
                    ({sprite.position.x}, {sprite.position.y})
                  </span>
                  {"end" in (sprite.multipart || {}) && (
                    <span className="part-end">
                      {(sprite.multipart as any).end}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
