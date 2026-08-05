import React, { useEffect, useRef } from "react";
import type { Annotation } from "../types";

interface SpriteTooltipProps {
  annotation: Annotation | null;
  imageUrl: string;
  size: number;
  margin: number;
  allAnnotations?: Annotation[];
  mousePos?: { x: number; y: number };
}

export const SpriteTooltip: React.FC<SpriteTooltipProps> = ({
  annotation,
  imageUrl,
  size,
  margin,
  allAnnotations = [],
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const zoomScale = 6;
  const displaySize = size * zoomScale;

  useEffect(() => {
    if (!annotation) return;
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

      ctx.drawImage(img, sx, sy, size, size, 0, 0, displaySize, displaySize);
    };
  }, [annotation, imageUrl, size, margin, displaySize]);

  if (!annotation) {
    return (
      <div className="inspector-panel empty-state">
        <div className="inspector-placeholder">
          <span className="placeholder-icon">🔍</span>
          <p>Hover over any sprite to inspect annotation details</p>
        </div>
      </div>
    );
  }

  const multipart = annotation.multipart;
  let sisterParts: Annotation[] = [];

  if (multipart?.multipartName) {
    sisterParts = allAnnotations.filter(
      (a) => a.multipart?.multipartName === multipart.multipartName
    );
  }

  return (
    <div className="inspector-panel">
      <div className="inspector-header">
        <div className="inspector-preview">
          <canvas
            ref={canvasRef}
            width={displaySize}
            height={displaySize}
            className="zoomed-canvas"
          />
        </div>
        <div className="inspector-title">
          <h3>{annotation.label}</h3>
          <span className="inspector-category">{annotation.category}</span>
        </div>
      </div>

      <div className="inspector-grid">
        <div className="info-row">
          <span className="info-label">Grid Position:</span>
          <span className="info-value font-mono">
            x: {annotation.position.x}, y: {annotation.position.y}
          </span>
        </div>

        <div className="info-row">
          <span className="info-label">Sprite Type:</span>
          <span className="info-value badge-type">{annotation.type}</span>
        </div>

        {multipart && (
          <div className="multipart-section">
            <h4 className="section-subtitle">🧩 Multipart Details</h4>

            <div className="info-row">
              <span className="info-label">Group Name:</span>
              <span className="info-value font-mono text-accent">
                {multipart.multipartName}
              </span>
            </div>

            <div className="info-row">
              <span className="info-label">Part Type:</span>
              <span className="info-value">{multipart.type}</span>
            </div>

            {"orientation" in multipart && multipart.orientation && (
              <div className="info-row">
                <span className="info-label">Orientation:</span>
                <span className="info-value capitalize">{multipart.orientation}</span>
              </div>
            )}

            {"end" in multipart && multipart.end && (
              <div className="info-row">
                <span className="info-label">End Alignment:</span>
                <span className="info-value capitalize">{multipart.end}</span>
              </div>
            )}

            {"rules" in multipart && multipart.rules && (
              <div className="rules-box">
                <span className="info-label">Connection Rules:</span>
                <div className="rules-grid">
                  {Object.entries(multipart.rules).map(([dir, allowed]) => (
                    <div key={dir} className="rule-item">
                      <span className="dir-tag">{dir}:</span>
                      <span className="allowed-list">
                        {Array.isArray(allowed) && allowed.length > 0
                          ? allowed.join(", ")
                          : "none"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sisterParts.length > 0 && (
              <div className="sister-parts">
                <span className="info-label">All Parts in Group ({sisterParts.length}):</span>
                <div className="sister-chips">
                  {sisterParts.map((part) => (
                    <span
                      key={`${part.position.x}-${part.position.y}`}
                      className={`sister-chip ${
                        part.label === annotation.label ? "active" : ""
                      }`}
                    >
                      {part.label} ({part.position.x}, {part.position.y})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
