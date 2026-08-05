import type { Info, Annotation, LoadedSpritesheet, MultipartGroup } from "../types";

// Dynamic import of info.json and spritesheet.png from packages/spritesheet-labeling/assets/spritesheets
const infoModules = import.meta.glob<Info>(
  "../../../spritesheet-labeling/assets/spritesheets/**/info.json",
  { eager: true, import: "default" }
);

const imageModules = import.meta.glob<string>(
  "../../../spritesheet-labeling/assets/spritesheets/**/spritesheet.png",
  { eager: true, query: "?url", import: "default" }
);

export function loadAllSpritesheets(): LoadedSpritesheet[] {
  const sheets: LoadedSpritesheet[] = [];

  for (const path in infoModules) {
    // Extract dataset ID, e.g., "roguelike/caves"
    const match = path.match(/spritesheets\/(.+?)\/info\.json$/);
    if (!match) continue;

    const id = match[1];
    const info = infoModules[path];

    // Find matching png image
    const imagePath = path.replace(/info\.json$/, "spritesheet.png");
    const imageUrl = imageModules[imagePath];

    if (!info || !imageUrl) continue;

    // Capitalize and format display name
    const displayName = id
      .split("/")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" / ");

    sheets.push({
      id,
      displayName,
      info,
      imageUrl,
    });
  }

  // Sort by display name
  return sheets.sort((a, b) => a.displayName.localeCompare(b.displayName));
}

export function getSpriteStyle(
  position: { x: number; y: number },
  size: number,
  margin: number,
  scale: number = 1
): {
  width: number;
  height: number;
  leftOffset: number;
  topOffset: number;
} {
  const leftOffset = position.x * (size + margin);
  const topOffset = position.y * (size + margin);

  return {
    width: size * scale,
    height: size * scale,
    leftOffset,
    topOffset,
  };
}

export function groupMultipartSprites(labels: Annotation[] = []): MultipartGroup[] {
  const groupMap = new Map<string, Annotation[]>();

  for (const label of labels) {
    if (label.multipart?.multipartName) {
      const name = label.multipart.multipartName;
      if (!groupMap.has(name)) {
        groupMap.set(name, []);
      }
      groupMap.get(name)!.push(label);
    }
  }

  const groups: MultipartGroup[] = [];

  for (const [multipartName, sprites] of groupMap.entries()) {
    // Determine orientation from first sprite with orientation defined, or infer
    let orientation: "vertical" | "horizontal" | undefined;

    for (const sprite of sprites) {
      if (sprite.multipart && "orientation" in sprite.multipart && sprite.multipart.orientation) {
        orientation = sprite.multipart.orientation as "vertical" | "horizontal";
        break;
      }
    }

    if (!orientation && sprites.length > 1) {
      const first = sprites[0];
      const second = sprites[1];
      if (first.position.x === second.position.x) {
        orientation = "vertical";
      } else if (first.position.y === second.position.y) {
        orientation = "horizontal";
      }
    }

    // Sort sprites based on orientation
    sprites.sort((a, b) => {
      if (orientation === "horizontal") {
        return a.position.x - b.position.x;
      } else if (orientation === "vertical") {
        return a.position.y - b.position.y;
      }
      return a.position.y - b.position.y || a.position.x - b.position.x;
    });

    const category = sprites[0]?.category || "miscellaneous";
    const type = sprites[0]?.type || "miscellaneous";

    groups.push({
      multipartName,
      category,
      type,
      sprites,
      orientation,
    });
  }

  return groups.sort((a, b) => a.multipartName.localeCompare(b.multipartName));
}
