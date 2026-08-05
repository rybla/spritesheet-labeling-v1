import React, { useEffect, useRef } from "react";
import type { Annotation } from "../types";

interface SpriteCardProps {
  annotation: Annotation;
  imageUrl: string;
  size: number;
  margin: number;
  scale?: number;
  isHovered?: boolean;
  isHighlighted?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
}

export const SpriteCard: React.FC<SpriteCardProps> = ({
  annotation,
  imageUrl,
  size,
  margin,
  scale = 2,
  isHovered = false,
  isHighlighted = false,
  onMouseEnter,
  onMouseLeave,
  onClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const displayWidth = size * scale;
  const displayHeight = size * scale;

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

      const sx = annotation.position.x * (size + margin);
      const sy = annotation.position.y * (size + margin);

      ctx.drawImage(img, sx, sy, size, size, 0, 0, displayWidth, displayHeight);
    };
  }, [imageUrl, annotation.position.x, annotation.position.y, size, margin, scale, displayWidth, displayHeight]);

  const isMultipart = Boolean(annotation.multipart);

  return (
    <div
      className={`sprite-card ${isHovered ? "hovered" : ""} ${isHighlighted ? "highlighted" : ""}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
    >
      <div className="sprite-preview-container">
        <canvas
          ref={canvasRef}
          width={displayWidth}
          height={displayHeight}
          className="sprite-canvas"
        />
        {isMultipart && (
          <span className="multipart-badge" title={`Multipart: ${annotation.multipart?.multipartName}`}>
            🧩
          </span>
        )}
      </div>

      <div className="sprite-info">
        <span className="sprite-label" title={annotation.label}>
          {annotation.label}
        </span>
        <div className="sprite-tags">
          <span className="tag category-tag">{annotation.category}</span>
          <span className="tag type-tag">{annotation.type}</span>
        </div>
      </div>
    </div>
  );
};
