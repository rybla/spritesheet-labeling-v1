import { loadSpritesheetDirectory, Info, SpriteType, Multipart } from "../src/lib.ts";
import { PNG } from "pngjs";
import fs from "fs";
import path from "path";

const dirpath = "./assets/spritesheets/roguelike/rpg";
const spritesheetPath = path.join(dirpath, "spritesheet.png");
const infoPath = path.join(dirpath, "info.json");

const imageBuffer = fs.readFileSync(spritesheetPath);
const png = PNG.sync.read(imageBuffer);

const size = 16;
const margin = 1;

const cols = Math.floor((png.width + margin) / (size + margin)); // 57
const rows = Math.floor((png.height + margin) / (size + margin)); // 31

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

  // Cols 0-1, Rows 0-5: Water tiles
  if (c <= 1 && r <= 5) return { category: "water", type: "water-surface", baseLabel: "water_tile" };

  // Cols 2-4, Rows 0-1 & 3-4: Pool water
  if (c >= 2 && c <= 4 && (r <= 1 || (r >= 3 && r <= 4))) return { category: "water", type: "water-surface", baseLabel: "pool_water" };

  // Cols 2-4, Rows 6-9: Flower garden tiles
  if (c >= 2 && c <= 4 && r >= 6 && r <= 9) return { category: "ground", type: "ground", baseLabel: "flower_garden" };

  // Cols 0-1, Rows 6-9: Garden grass
  if (c <= 1 && r >= 6 && r <= 9) return { category: "ground", type: "ground", baseLabel: "garden_grass" };

  // Cols 5-7, Rows 0-1: Sand ground
  if (c >= 5 && c <= 7 && r <= 1) return { category: "ground", type: "ground", baseLabel: "sand_ground" };

  // Cols 5-7, Rows 2-5: Dirt path
  if (c >= 5 && c <= 7 && r >= 2 && r <= 5) return { category: "ground", type: "ground", baseLabel: "dirt_path" };

  // Cols 5-7, Rows 6-9: Dark earth ground
  if (c >= 5 && c <= 7 && r >= 6 && r <= 9) return { category: "ground", type: "ground", baseLabel: "dark_earth_ground" };

  // Cols 8-9, Rows 0-9: Market Stalls
  if (c >= 8 && c <= 9 && r <= 9) return { category: "market", type: "table", baseLabel: "market_stall" };

  // Cols 10-13, Rows 0-1: Blacksmith / Forge / Anvils
  if (c >= 10 && c <= 13 && r <= 1) return { category: "blacksmith", type: "item", baseLabel: "forge_anvil" };

  // Cols 10-13, Rows 2-3: Beds (Vertical 2-part beds)
  if (c >= 10 && c <= 13 && (r === 2 || r === 3)) {
    const mpName = `bed_${c}`;
    const orientation = "vertical" as const;
    const end = r === 2 ? ("top" as const) : ("bottom" as const);
    return {
      category: "furniture",
      type: "bed",
      baseLabel: r === 2 ? "bed_top" : "bed_bottom",
      multipart: { type: "linear-end", multipartName: mpName, orientation, end },
    };
  }

  // Col 10-13, Row 4: Single Bed / Sleeping Mat
  if (c >= 10 && c <= 13 && r === 4) return { category: "furniture", type: "bed", baseLabel: "sleeping_mat" };

  // Cols 10-13, Rows 5-6: Shop Counters / Shelves
  if (c >= 10 && c <= 13 && r >= 5 && r <= 6) return { category: "furniture", type: "table", baseLabel: "shop_counter" };

  // Cols 10-13, Rows 7-9: Trees / Bushes
  if (c >= 10 && c <= 13 && r >= 7 && r <= 9) return { category: "vegetation", type: "tree", baseLabel: "green_tree" };

  // Cols 14-17, Rows 0-1: Tables
  if (c >= 14 && c <= 17 && r <= 1) return { category: "furniture", type: "table", baseLabel: "table" };

  // Cols 14-17, Rows 2-4: Chairs / Stools / Armchairs
  if (c >= 14 && c <= 17 && r >= 2 && r <= 4) return { category: "furniture", type: "chair", baseLabel: "chair" };

  // Cols 14-17, Rows 5-6: Long Tables
  if (c >= 14 && c <= 17 && r >= 5 && r <= 6) return { category: "furniture", type: "table", baseLabel: "long_table" };

  // Cols 14-17, Rows 7-9: Trees / Cactus
  if (c >= 14 && c <= 17 && r >= 7 && r <= 9) return { category: "vegetation", type: "tree", baseLabel: "tree" };

  // Cols 18-20, Rows 0-1: Signposts / Wooden Posts
  if (c >= 18 && c <= 20 && r <= 1) return { category: "furniture", type: "decoration", baseLabel: "signpost" };

  // Cols 18-20, Rows 2-4: Cabinets / Dressers
  if (c >= 18 && c <= 20 && r >= 2 && r <= 4) return { category: "furniture", type: "storage", baseLabel: "cabinet" };

  // Cols 18-20, Rows 5-6: Wardrobes / Closets
  if (c >= 18 && c <= 20 && r >= 5 && r <= 6) return { category: "furniture", type: "storage", baseLabel: "wardrobe" };

  // Cols 18-20, Rows 7-9: Candlesticks / Mirrors / Clocks
  if (c >= 18 && c <= 20 && r >= 7 && r <= 9) return { category: "decoration", type: "lighting", baseLabel: "candlestick_mirror" };

  // Cols 21-23, Rows 0-1: Crates / Barrels
  if (c >= 21 && c <= 23 && r <= 1) return { category: "storage", type: "storage", baseLabel: "crate_barrel" };

  // Cols 21-23, Rows 2-6: Bookcases
  if (c >= 21 && c <= 23 && r >= 2 && r <= 6) return { category: "furniture", type: "storage", baseLabel: "bookcase" };

  // Cols 21-23, Rows 7-9: Clocks / Potted Plants
  if (c >= 21 && c <= 23 && r >= 7 && r <= 9) {
    if (r === 9 && c === 21) return { category: "vegetation", type: "plant", baseLabel: "potted_plant" };
    return { category: "decoration", type: "decoration", baseLabel: "clock_mirror" };
  }

  // Cols 24-26, Rows 0-1: Sinks / Tubs
  if (c >= 24 && c <= 26 && r <= 1) return { category: "plumbing", type: "plumbing", baseLabel: "sink_tub" };

  // Cols 24-26, Rows 2-6: Fireplaces / Stoves
  if (c >= 24 && c <= 26 && r >= 2 && r <= 6) return { category: "heating", type: "hearth", baseLabel: "fireplace" };

  // Cols 24-26, Rows 7-9: Wooden Doors
  if (c >= 24 && c <= 26 && r >= 7 && r <= 9) return { category: "door", type: "door", baseLabel: "wooden_door" };

  // Cols 27-29, Rows 0-1: Kitchen Countertops
  if (c >= 27 && c <= 29 && r <= 1) return { category: "kitchen", type: "table", baseLabel: "countertop" };

  // Cols 27-29, Rows 2-4: Stoves / Ovens
  if (c >= 27 && c <= 29 && r >= 2 && r <= 4) return { category: "kitchen", type: "hearth", baseLabel: "stove_oven" };

  // Cols 27-29, Rows 5-9: Double Doors (Horizontal 2-part doors)
  if (c >= 27 && c <= 28 && r >= 5 && r <= 9) {
    const mpName = `double_door_${r}`;
    const orientation = "horizontal" as const;
    const end = c === 27 ? ("left" as const) : ("right" as const);
    return {
      category: "door",
      type: "door",
      baseLabel: c === 27 ? "double_door_left" : "double_door_right",
      multipart: { type: "linear-end", multipartName: mpName, orientation, end },
    };
  }
  if (c === 29 && r >= 5 && r <= 9) return { category: "door", type: "door", baseLabel: "single_door" };

  // Cols 30-32, Rows 0-1: Kitchen Sinks
  if (c >= 30 && c <= 32 && r <= 1) return { category: "kitchen", type: "plumbing", baseLabel: "kitchen_sink" };

  // Cols 30-35, Rows 2-9: Gates & Cell Doors
  if (c >= 30 && c <= 35 && r >= 2 && r <= 9) return { category: "door", type: "door", baseLabel: "gate_door" };

  // Cols 36-45, Rows 0-9: Windows
  if (c >= 36 && c <= 45 && r <= 9) return { category: "window", type: "window", baseLabel: "window" };

  // Cols 46-51, Rows 0-9: Wall Banners / Flags
  if (c >= 46 && c <= 51 && r <= 9) return { category: "banner", type: "flag", baseLabel: "wall_banner" };

  // Cols 52-54, Rows 0-9: Curtains
  if (c >= 52 && c <= 54 && r <= 9) return { category: "curtain", type: "flag", baseLabel: "curtain" };

  // Cols 55-56, Rows 0-9: Fireplaces / Hearths
  if (c >= 55 && c <= 56 && r <= 9) return { category: "heating", type: "hearth", baseLabel: "hearth_fireplace" };

  // --- Rows 10 to 19 ---

  // Cols 0-9, Rows 10-19: Floor Tiles
  if (c <= 1 && r >= 10 && r <= 13) return { category: "ground", type: "ground", baseLabel: "flower_grass" };
  if (c <= 1 && r >= 14 && r <= 19) return { category: "ground", type: "ground", baseLabel: "grass_tile" };
  if (c >= 2 && c <= 4 && r >= 10 && r <= 13) return { category: "ground", type: "ground", baseLabel: "marble_floor" };
  if (c >= 2 && c <= 4 && r >= 14 && r <= 19) return { category: "ground", type: "ground", baseLabel: "cobblestone_floor" };
  if (c >= 5 && c <= 7 && r >= 10 && r <= 13) return { category: "ground", type: "ground", baseLabel: "dirt_floor" };
  if (c >= 5 && c <= 7 && r >= 14 && r <= 19) return { category: "ground", type: "ground", baseLabel: "sand_floor" };
  if (c >= 8 && c <= 9 && r >= 10 && r <= 11) return { category: "ground", type: "ground", baseLabel: "lawn_tile" };
  if (c >= 8 && c <= 9 && r >= 12 && r <= 19) return { category: "ground", type: "ground", baseLabel: "autumn_dirt_floor" };

  // Cols 10-26, Rows 10-11: Vegetation / Lilypads
  if (c >= 10 && c <= 26 && r >= 10 && r <= 11) {
    if ((c === 12 || c === 13 || c === 21 || c === 22) && r === 11) {
      return { category: "water", type: "water-surface", baseLabel: "lilypad" };
    }
    return { category: "vegetation", type: "plant", baseLabel: "tree_bush_plant" };
  }

  // Cols 10-39, Rows 12-19: Building Walls / Structures
  if (c >= 10 && c <= 13 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "sandstone_wall" };
  if (c >= 14 && c <= 17 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "plaster_wall" };
  if (c >= 18 && c <= 20 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "stone_wall" };
  if (c >= 21 && c <= 23 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "castle_wall" };
  if (c >= 24 && c <= 26 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "marble_wall" };

  if (c >= 27 && c <= 29 && r >= 10 && r <= 11) return { category: "decoration", type: "decoration", baseLabel: "painting_frame" };
  if (c >= 27 && c <= 29 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "dark_stone_wall" };

  if (c >= 30 && c <= 32 && r >= 10 && r <= 11) return { category: "storage", type: "storage", baseLabel: "barrel_crate" };
  if (c >= 30 && c <= 32 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "light_stone_wall" };

  if (c >= 33 && c <= 35 && r >= 10 && r <= 11) return { category: "storage", type: "storage", baseLabel: "treasure_chest" };
  if (c >= 33 && c <= 35 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "log_cabin_wall" };

  if (c >= 36 && c <= 39 && r >= 10 && r <= 11) return { category: "storage", type: "storage", baseLabel: "sack_crate" };
  if (c >= 36 && c <= 39 && r >= 12 && r <= 19) return { category: "wall", type: "wall", baseLabel: "plank_wall" };

  // Cols 40-56, Rows 10-19: Treasure, Campsite, Library, Cemetery, Mining, Food
  if (c >= 40 && c <= 41 && r >= 10 && r <= 11) return { category: "treasure", type: "item", baseLabel: "gold_pile" };
  if (c >= 42 && c <= 45 && r >= 10 && r <= 11) return { category: "campsite", type: "item", baseLabel: "tent_campsite" };
  if (c >= 42 && c <= 45 && r >= 12 && r <= 19) return { category: "library", type: "storage", baseLabel: "library_shelf_desk" };
  if (c >= 46 && c <= 48 && r >= 10 && r <= 11) return { category: "cemetery", type: "decoration", baseLabel: "gravestone_tent" };
  if (c >= 46 && c <= 48 && r >= 12 && r <= 19) return { category: "mining", type: "mechanism", baseLabel: "minecart_track_switch" };
  if (c >= 49 && c <= 51 && r >= 10 && r <= 11) return { category: "cemetery", type: "decoration", baseLabel: "gravestone_cross" };
  if (c >= 49 && c <= 51 && r >= 12 && r <= 19) return { category: "mining", type: "bridge", baseLabel: "minecart_track_cart" };
  if (c >= 52 && c <= 54 && r >= 10 && r <= 11) return { category: "lighting", type: "lighting", baseLabel: "torch_lantern" };

  // Stumps / Roots at cols 52-56, rows 18-19
  if (c >= 52 && c <= 56 && r >= 18 && r <= 19) {
    if (c >= 55) return { category: "vegetation", type: "root", baseLabel: "tree_stump" };
  }

  if (c >= 52 && c <= 54 && r >= 12 && r <= 19) return { category: "mining", type: "rock", baseLabel: "minecart_rock" };
  if (c >= 55 && c <= 56 && r >= 10 && r <= 11) return { category: "food", type: "item", baseLabel: "food_potion" };
  if (c >= 55 && c <= 56 && r >= 12 && r <= 19) return { category: "food", type: "item", baseLabel: "food_dish" };

  // --- Rows 20 to 30 ---

  // Cols 0-1, Rows 20-24: Purple Crystal Dirt Ground
  if (c <= 1 && r >= 20 && r <= 24) return { category: "ground", type: "ground", baseLabel: "purple_crystal_ground" };

  // Cols 2-4, Rows 20-24: Beige Tile Ground
  if (c >= 2 && c <= 4 && r >= 20 && r <= 24) return { category: "ground", type: "ground", baseLabel: "beige_tile_ground" };

  // Cols 5-7, Rows 20-24: Grey Tile Ground
  if (c >= 5 && c <= 7 && r >= 20 && r <= 24) return { category: "ground", type: "ground", baseLabel: "grey_tile_ground" };

  // Cols 8-9, Rows 20-24: Orange Tile Ground
  if (c >= 8 && c <= 9 && r >= 20 && r <= 24) return { category: "ground", type: "ground", baseLabel: "orange_tile_ground" };

  // Cols 10-37, Rows 20-24: Peaked Roofs
  if (c >= 10 && c <= 37 && r >= 20 && r <= 24) return { category: "roof", type: "roof", baseLabel: "peaked_roof" };

  // Cols 38-41, Rows 20-24: Minecart Rails / Ladders
  if (c >= 38 && c <= 41 && r >= 20 && r <= 24) return { category: "mining", type: "bridge", baseLabel: "minecart_rail_ladder" };

  // Cols 42-45, Rows 20-23: Crystal / Gem Clusters
  if (c >= 42 && c <= 45 && r >= 20 && r <= 23) return { category: "crystal", type: "rock", baseLabel: "crystal_gem" };

  // Cols 42-45, Row 24: Wooden Fence
  if (c >= 42 && c <= 45 && r === 24) return { category: "fence", type: "fence", baseLabel: "wooden_fence" };

  // Cols 46-51, Rows 20-24: Fences / Gates
  if (c >= 46 && c <= 51 && r >= 20 && r <= 24) return { category: "fence", type: "fence", baseLabel: "wooden_fence_gate" };

  // Cols 52-56, Rows 20-24: Rock / Ore Piles / Stumps
  if (c >= 52 && c <= 56 && r >= 20 && r <= 24) return { category: "rock", type: "rock", baseLabel: "rock_stump_ore" };

  // Cols 0-8, Rows 25-30: Color Block Ground Tiles
  if (c <= 8 && r >= 25 && r <= 30) return { category: "ground", type: "ground", baseLabel: "color_block_ground" };

  // Cols 9-39, Rows 25-30: UI Frames / Borders
  if (c >= 9 && c <= 39 && r >= 25 && r <= 30) return { category: "ui", type: "ui", baseLabel: "ui_frame_border" };

  // Cols 40-45, Rows 25-29: Square Floor Tiles
  if (c >= 40 && c <= 45 && r >= 25 && r <= 29) return { category: "ground", type: "ground", baseLabel: "square_floor_tile" };

  // Cols 46-56, Rows 25-30: Ramps / Slopes / UI Arrows
  if (c >= 46 && c <= 56 && r >= 25 && r <= 30) return { category: "ui", type: "ui", baseLabel: "ramp_slope_ui_arrow" };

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
