import type { Annotation, Info, SpriteType, Multipart } from "common";

export type { Annotation, Info, SpriteType, Multipart };

export interface LoadedSpritesheet {
  id: string; // e.g. "roguelike/caves"
  displayName: string; // e.g. "Roguelike / Caves"
  info: Info;
  imageUrl: string;
}

export interface MultipartGroup {
  multipartName: string;
  category: string;
  type: string;
  sprites: Annotation[];
  orientation?: "vertical" | "horizontal";
}

export type GroupByOption = "category" | "type" | "multipartName" | "multipartStatus" | "none";

export type ViewMode = "grid" | "multipart";
