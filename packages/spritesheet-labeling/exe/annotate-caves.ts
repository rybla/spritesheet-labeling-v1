import { loadSpritesheetDirectory, SpriteType, Multipart } from "../src/lib.ts";
import { PNG } from "pngjs";
import fs from "fs";
import path from "path";

const dirpath = "./assets/spritesheets/roguelike/caves";
const spritesheetPath = path.join(dirpath, "spritesheet.png");
const infoPath = path.join(dirpath, "info.json");

const imageBuffer = fs.readFileSync(spritesheetPath);
const png = PNG.sync.read(imageBuffer);

const size = 16;
const margin = 1;

const cols = Math.floor((png.width + margin) / (size + margin)); // 29
const rows = Math.floor((png.height + margin) / (size + margin)); // 18

function isCellNonEmpty(col: number, row: number): boolean {
  const pxX = col * (size + margin);
  const pxY = row * (size + margin);
  for (let dy = 0; dy < size; dy++) {
    for (let dx = 0; dx < size; dx++) {
      const idx = 4 * ((pxY + dy) * png.width + (pxX + dx));
      if (png.data[idx + 3] > 0) return true;
    }
  }
  return false;
}

type Classification = {
  category: string;
  type: SpriteType;
  baseLabel: string;
  multipart?: Multipart;
};

function classifyCell(c: number, r: number): Classification {
  // --- Rows 0 to 9 ---

  // Cols 0-7, Rows 0-1: Stalagmites and dirt/mossy rock mounds
  if (c >= 0 && c <= 3 && r >= 0 && r <= 1) {
    return { category: "rock", type: "rock", baseLabel: "stalagmite_dirt" };
  }
  if (c >= 4 && c <= 7 && r >= 0 && r <= 1) {
    return { category: "rock", type: "rock", baseLabel: "stalagmite_mossy" };
  }

  // Cols 0-7, Row 2: Bones and Pebbles
  if (c >= 0 && c <= 3 && r === 2) {
    return { category: "decoration", type: "decoration", baseLabel: "bones" };
  }
  if (c >= 4 && c <= 7 && r === 2) {
    return { category: "rock", type: "rock", baseLabel: "pebbles" };
  }

  // Cols 0-7, Rows 3-4: Mushrooms, Cave Vines, Wood Supports
  if (c >= 0 && c <= 3 && r >= 3 && r <= 4) {
    return { category: "plant", type: "plant", baseLabel: "cave_mushroom" };
  }
  if (c >= 4 && c <= 5 && r >= 3 && r <= 4) {
    const mpName = `cave_vine_col_${c}`;
    const orientation = "vertical" as const;
    const end = r === 3 ? ("top" as const) : ("bottom" as const);
    return {
      category: "root",
      type: "root",
      baseLabel: r === 3 ? "cave_vine_top" : "cave_vine_bottom",
      multipart: { type: "linear-end", multipartName: mpName, orientation, end },
    };
  }
  if (c >= 6 && c <= 7 && r >= 3 && r <= 4) {
    const mpName = `wood_support_col_${c}`;
    const orientation = "vertical" as const;
    const end = r === 3 ? ("top" as const) : ("bottom" as const);
    return {
      category: "structure",
      type: "barrier",
      baseLabel: r === 3 ? "wood_support_top" : "wood_support_bottom",
      multipart: { type: "linear-end", multipartName: mpName, orientation, end },
    };
  }

  // Cols 0-7, Rows 5-6: Stone Pillars, Pillar Fragments, Wooden Crates
  if (c >= 0 && c <= 3 && r >= 5 && r <= 6) {
    const mpName = `stone_pillar_col_${c}`;
    const orientation = "vertical" as const;
    const end = r === 5 ? ("top" as const) : ("bottom" as const);
    return {
      category: "structure",
      type: "wall",
      baseLabel: r === 5 ? "stone_pillar_top" : "stone_pillar_bottom",
      multipart: { type: "linear-end", multipartName: mpName, orientation, end },
    };
  }
  if (c === 4 && r >= 5 && r <= 6) {
    return { category: "structure", type: "rock", baseLabel: "pillar_fragment" };
  }
  if (c >= 5 && c <= 7 && r >= 5 && r <= 6) {
    return { category: "storage", type: "storage", baseLabel: "wooden_crate" };
  }

  // Cols 0-7, Rows 7-9: Cage Bars & Timber Scaffold Frame
  if (c >= 0 && c <= 3 && r >= 7 && r <= 9) {
    return { category: "barrier", type: "barrier", baseLabel: "iron_cage_bars" };
  }
  if (c >= 4 && c <= 7 && r >= 7 && r <= 9) {
    return { category: "structure", type: "barrier", baseLabel: "mine_timber_scaffold" };
  }

  // Cols 8-20, Rows 0-4: Grey Stone Cave Walls
  if (c >= 8 && c <= 15 && r >= 0 && r <= 1) {
    return { category: "wall", type: "wall", baseLabel: "grey_stone_wall_top" };
  }
  if (c >= 16 && c <= 20 && r >= 0 && r <= 1) {
    return { category: "wall", type: "wall", baseLabel: "grey_stone_arch_top" };
  }
  if (c >= 8 && c <= 15 && r >= 2 && r <= 4) {
    return { category: "wall", type: "wall", baseLabel: "grey_stone_wall_face" };
  }
  if (c >= 16 && c <= 20 && r >= 2 && r <= 4) {
    return { category: "wall", type: "wall", baseLabel: "grey_stone_wall_brick" };
  }

  // Cols 8-20, Rows 5-9: Brown Dirt / Wooden Cave Walls
  if (c >= 8 && c <= 15 && r >= 5 && r <= 6) {
    return { category: "wall", type: "wall", baseLabel: "brown_dirt_wall_top" };
  }
  if (c >= 16 && c <= 20 && r >= 5 && r <= 6) {
    return { category: "wall", type: "wall", baseLabel: "brown_dirt_arch_top" };
  }
  if (c >= 8 && c <= 15 && r >= 7 && r <= 9) {
    return { category: "wall", type: "wall", baseLabel: "brown_dirt_wall_face" };
  }
  if (c >= 16 && c <= 20 && r >= 7 && r <= 9) {
    return { category: "wall", type: "wall", baseLabel: "brown_dirt_wall_plank" };
  }

  // Cols 21-28, Rows 0-4: Upper Archways & Double Doors
  if (c >= 21 && c <= 28 && r >= 0 && r <= 1) {
    const pairCol = Math.floor((c - 21) / 2) * 2 + 21;
    const mpName = `arched_door_r${r}_c${pairCol}`;
    const orientation = "horizontal" as const;
    const end = (c - 21) % 2 === 0 ? ("left" as const) : ("right" as const);
    return {
      category: "door",
      type: "door",
      baseLabel: (c - 21) % 2 === 0 ? "arched_door_left" : "arched_door_right",
      multipart: { type: "linear-end", multipartName: mpName, orientation, end },
    };
  }
  if (c >= 21 && c <= 28 && r >= 2 && r <= 4) {
    return { category: "door", type: "door", baseLabel: "stone_archway" };
  }

  // Cols 21-28, Rows 5-9: Lower Wooden Cave Doors & Frame Trim
  if (c >= 21 && c <= 28 && r >= 5 && r <= 6) {
    const pairCol = Math.floor((c - 21) / 2) * 2 + 21;
    const mpName = `wooden_cave_door_r${r}_c${pairCol}`;
    const orientation = "horizontal" as const;
    const end = (c - 21) % 2 === 0 ? ("left" as const) : ("right" as const);
    return {
      category: "door",
      type: "door",
      baseLabel: (c - 21) % 2 === 0 ? "wooden_cave_door_left" : "wooden_cave_door_right",
      multipart: { type: "linear-end", multipartName: mpName, orientation, end },
    };
  }
  if (c >= 21 && c <= 28 && r >= 7 && r <= 9) {
    return { category: "door", type: "door", baseLabel: "cave_door_frame" };
  }

  // --- Rows 10 to 17 ---

  // Cols 0-7, Rows 10-17: Water Pools and Streams
  if (c >= 0 && c <= 7 && r >= 10 && r <= 13) {
    return { category: "water-surface", type: "water-surface", baseLabel: "underground_pool" };
  }
  if (c >= 0 && c <= 7 && r >= 14 && r <= 17) {
    return { category: "water-surface", type: "water-surface", baseLabel: "underground_stream" };
  }

  // Cols 8-13, Rows 10-17: Ores, Crystals, Tools, Tracks, Braziers
  if (c >= 8 && c <= 13 && r === 10) {
    return { category: "rock", type: "rock", baseLabel: "gravel_dirt" };
  }
  if (c >= 8 && c <= 13 && r === 11) {
    return { category: "rock", type: "rock", baseLabel: "ore_vein" };
  }
  if (c >= 8 && c <= 13 && (r === 12 || r === 13)) {
    return { category: "rock", type: "rock", baseLabel: "crystal_cluster" };
  }
  if (c >= 8 && c <= 13 && r === 14) {
    return { category: "item", type: "item", baseLabel: "mining_pickaxe_bones" };
  }
  if (c >= 8 && c <= 13 && r === 15) {
    return { category: "item", type: "item", baseLabel: "mining_loot_supplies" };
  }
  if (c >= 8 && c <= 10 && (r === 16 || r === 17)) {
    return { category: "mechanism", type: "mechanism", baseLabel: "minecart_track" };
  }
  if (c === 11 && (r === 16 || r === 17)) {
    return { category: "structure", type: "barrier", baseLabel: "mine_post" };
  }
  if ((c === 12 || c === 13) && r === 16) {
    return { category: "item", type: "item", baseLabel: "iron_nugget" };
  }
  if ((c === 12 || c === 13) && r === 17) {
    return { category: "lighting", type: "lighting", baseLabel: "burning_brazier" };
  }

  // Cols 14-20, Rows 10-17: Cavern Floor Tiles
  if (c >= 14 && c <= 20 && (r === 10 || r === 11)) {
    return { category: "ground", type: "ground", baseLabel: "grey_stone_floor" };
  }
  if (c >= 14 && c <= 20 && (r === 12 || r === 13)) {
    return { category: "ground", type: "ground", baseLabel: "brown_dirt_floor" };
  }
  if (c >= 14 && c <= 20 && (r === 14 || r === 15)) {
    return { category: "ground", type: "ground", baseLabel: "sand_floor" };
  }
  if (c >= 14 && c <= 20 && (r === 16 || r === 17)) {
    return { category: "ground", type: "ground", baseLabel: "slate_floor" };
  }

  // Cols 21-28, Rows 10-17: Cavern Entrances, Gates, Shafts, Large Arch Doors, Ladders
  if (c >= 21 && c <= 23 && r >= 10 && r <= 13) {
    return { category: "structure", type: "door", baseLabel: "cavern_tunnel_entrance" };
  }
  if (c >= 24 && c <= 26 && r >= 10 && r <= 13) {
    return { category: "structure", type: "door", baseLabel: "iron_gate_entrance" };
  }
  if (c >= 27 && c <= 28 && r >= 10 && r <= 13) {
    return { category: "structure", type: "stairs", baseLabel: "mine_shaft_pit" };
  }
  if (c >= 21 && c <= 23 && r >= 14 && r <= 15) {
    return { category: "door", type: "door", baseLabel: "large_wooden_arch_door" };
  }
  if (c >= 24 && c <= 26 && r >= 14 && r <= 15) {
    return { category: "door", type: "door", baseLabel: "large_stone_arch_door" };
  }
  if (c >= 27 && c <= 28 && r >= 14 && r <= 15) {
    return { category: "stairs", type: "stairs", baseLabel: "wooden_mine_ladder" };
  }
  if (c >= 21 && c <= 23 && r >= 16 && r <= 17) {
    return { category: "door", type: "door", baseLabel: "wooden_door_frame_bottom" };
  }
  if (c >= 24 && c <= 26 && r >= 16 && r <= 17) {
    return { category: "door", type: "door", baseLabel: "stone_door_frame_bottom" };
  }
  if (c >= 27 && c <= 28 && r >= 16 && r <= 17) {
    return { category: "stairs", type: "stairs", baseLabel: "wooden_mine_ladder_bottom" };
  }

  return { category: "miscellaneous", type: "miscellaneous", baseLabel: "sprite" };
}

const labels: any[] = [];
const counters: Record<string, number> = {};

for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (!isCellNonEmpty(c, r)) continue;

    const classification = classifyCell(c, r);
    const { baseLabel, category, type } = classification;

    counters[baseLabel] = (counters[baseLabel] || 0) + 1;
    const label = `${baseLabel}_${counters[baseLabel]}`;

    const annotation: any = {
      position: { x: c, y: r },
      category,
      label,
      type,
    };

    if (classification.multipart) {
      annotation.multipart = classification.multipart;
    }

    labels.push(annotation);
  }
}

console.log(`Annotated ${labels.length} non-empty sprites out of ${cols * rows} grid cells.`);

const newInfo = {
  size,
  margin,
  labels,
};

fs.writeFileSync(infoPath, JSON.stringify(newInfo, null, 2) + "\n", "utf-8");
console.log(`Saved updated info.json to ${infoPath}`);

// Validate schema
try {
  const loaded = loadSpritesheetDirectory(dirpath);
  console.log(`Successfully validated info.json with loadSpritesheetDirectory! Total labels validated: ${loaded.info.labels?.length}`);
} catch (err) {
  console.error("Validation error:", err);
  process.exit(1);
}
