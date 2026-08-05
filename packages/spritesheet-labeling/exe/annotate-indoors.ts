import { loadSpritesheetDirectory, Info, SpriteType, Multipart } from "../src/lib.ts";
import { PNG } from "pngjs";
import fs from "fs";
import path from "path";

const dirpath = "./assets/spritesheets/roguelike/indoors";
const spritesheetPath = path.join(dirpath, "spritesheet.png");
const infoPath = path.join(dirpath, "info.json");

const imageBuffer = fs.readFileSync(spritesheetPath);
const png = PNG.sync.read(imageBuffer);

const size = 16;
const margin = 1;

const cols = Math.floor((png.width + margin) / (size + margin)); // 27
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
  // --- Rows 0 to 8: Tables, Chairs, Beds, Lighting, Curtains ---

  // Cols 0-3, Rows 0-1: Dining & Oval Tables
  if (c <= 1 && r <= 1) {
    const mpName = `table_large_wood_${r}`;
    const end = c === 0 ? "left" as const : "right" as const;
    return {
      category: "table",
      type: "table",
      baseLabel: r === 0 ? "table_large_wood_top" : "table_large_wood_bottom",
      multipart: { type: "linear-end", multipartName: mpName, orientation: "horizontal", end },
    };
  }
  if (c >= 2 && c <= 3 && r <= 1) {
    const mpName = `table_oval_wood_${r}`;
    const end = c === 2 ? "left" as const : "right" as const;
    return {
      category: "table",
      type: "table",
      baseLabel: r === 0 ? "table_oval_wood_top" : "table_oval_wood_bottom",
      multipart: { type: "linear-end", multipartName: mpName, orientation: "horizontal", end },
    };
  }

  // Cols 4-7, Rows 0-2: Square & Round Tables
  if (c >= 4 && c <= 5 && r <= 2) {
    return { category: "table", type: "table", baseLabel: "table_square_wood" };
  }
  if (c >= 6 && c <= 7 && r <= 2) {
    return { category: "table", type: "table", baseLabel: "table_round_wood" };
  }

  // Cols 0-3, Rows 2-8: Chairs & Seating
  if (c <= 3 && r === 2) return { category: "chair", type: "chair", baseLabel: "chair_wooden" };
  if (c <= 3 && r === 3) return { category: "chair", type: "chair", baseLabel: "stool_wooden" };
  if (c <= 3 && r === 4) return { category: "chair", type: "chair", baseLabel: "chair_simple" };
  if (c <= 3 && r === 5) return { category: "chair", type: "chair", baseLabel: "armchair_padded" };
  if (c <= 3 && r === 6) return { category: "chair", type: "chair", baseLabel: "throne_ornate" };
  if (c <= 3 && r === 7) return { category: "chair", type: "chair", baseLabel: "chair_cushioned" };
  if (c <= 3 && r === 8) return { category: "chair", type: "chair", baseLabel: "chair_office" };

  // Cols 4-7, Rows 3-5: Small Tables, Desks & Nightstands
  if (c >= 4 && c <= 6 && r === 3) return { category: "table", type: "table", baseLabel: "table_end_wood" };
  if (c >= 4 && c <= 6 && r === 4) return { category: "table", type: "table", baseLabel: "desk_small_wood" };
  if (c === 7 && r === 4) return { category: "table", type: "table", baseLabel: "nightstand_wood" };
  if (c >= 4 && c <= 6 && r === 5) return { category: "storage", type: "storage", baseLabel: "drawer_unit_small" };

  // Cols 4-8, Rows 6-8: Sofas & Benches
  if (c >= 4 && c <= 8 && r === 6) return { category: "chair", type: "chair", baseLabel: "bench_wooden" };
  if (c >= 4 && c <= 8 && r === 7) return { category: "chair", type: "chair", baseLabel: "sofa_orange" };
  if (c >= 4 && c <= 8 && r === 8) return { category: "chair", type: "chair", baseLabel: "sofa_tan" };

  // Cols 8-9, Rows 0-5: Double Beds (Orange, Green, Tan)
  if (c >= 8 && c <= 9 && r <= 1) {
    const mpName = `bed_orange_double_${c}`;
    const end = r === 0 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 0 ? "bed_orange_double_top" : "bed_orange_double_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 8 && c <= 9 && r >= 2 && r <= 3) {
    const mpName = `bed_green_double_${c}`;
    const end = r === 2 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 2 ? "bed_green_double_top" : "bed_green_double_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 8 && c <= 9 && r >= 4 && r <= 5) {
    const mpName = `bed_tan_double_${c}`;
    const end = r === 4 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 4 ? "bed_tan_double_top" : "bed_tan_double_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }

  // Cols 10-11, Rows 0-5: Single Beds (Orange, Green, Tan)
  if (c >= 10 && c <= 11 && r <= 1) {
    const mpName = `bed_orange_single_${c}`;
    const end = r === 0 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 0 ? "bed_orange_single_top" : "bed_orange_single_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 10 && c <= 11 && r >= 2 && r <= 3) {
    const mpName = `bed_green_single_${c}`;
    const end = r === 2 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 2 ? "bed_green_single_top" : "bed_green_single_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 10 && c <= 11 && r >= 4 && r <= 5) {
    const mpName = `bed_tan_single_${c}`;
    const end = r === 4 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 4 ? "bed_tan_single_top" : "bed_tan_single_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }

  // Cols 12-15, Rows 0-5: Royal & Canopy Beds (Orange, Green, Tan)
  if (c >= 12 && c <= 13 && r <= 1) {
    const mpName = `bed_canopy_orange_${c}`;
    const end = r === 0 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 0 ? "bed_canopy_orange_top" : "bed_canopy_orange_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 14 && c <= 15 && r <= 1) {
    const mpName = `bed_canopy_green_${c}`;
    const end = r === 0 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 0 ? "bed_canopy_green_top" : "bed_canopy_green_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 12 && c <= 13 && r >= 2 && r <= 3) {
    const mpName = `bed_royal_orange_${c}`;
    const end = r === 2 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 2 ? "bed_royal_orange_top" : "bed_royal_orange_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 14 && c <= 15 && r >= 2 && r <= 3) {
    const mpName = `bed_royal_green_${c}`;
    const end = r === 2 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 2 ? "bed_royal_green_top" : "bed_royal_green_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 12 && c <= 13 && r >= 4 && r <= 5) {
    const mpName = `bed_royal_tan_${c}`;
    const end = r === 4 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 4 ? "bed_royal_tan_top" : "bed_royal_tan_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 14 && c <= 15 && r >= 4 && r <= 5) {
    const mpName = `bed_royal_tan_alt_${c}`;
    const end = r === 4 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 4 ? "bed_royal_tan_top" : "bed_royal_tan_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }

  // Cols 8-15, Rows 6-8: Bunk Beds & Bed Frames
  if (c >= 8 && c <= 9 && r >= 6 && r <= 7) {
    const mpName = `bunk_bed_orange_${c}`;
    const end = r === 6 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 6 ? "bunk_bed_orange_top" : "bunk_bed_orange_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 10 && c <= 11 && r >= 6 && r <= 7) {
    const mpName = `bunk_bed_green_${c}`;
    const end = r === 6 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 6 ? "bunk_bed_green_top" : "bunk_bed_green_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 12 && c <= 13 && r >= 6 && r <= 7) {
    const mpName = `bunk_bed_tan_${c}`;
    const end = r === 6 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 6 ? "bunk_bed_tan_top" : "bunk_bed_tan_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 14 && c <= 15 && r >= 6 && r <= 7) {
    const mpName = `bed_wood_orange_${c}`;
    const end = r === 6 ? "top" as const : "bottom" as const;
    return { category: "bed", type: "bed", baseLabel: r === 6 ? "bed_wood_orange_top" : "bed_wood_orange_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 8 && c <= 15 && r === 8) {
    return { category: "bed", type: "bed", baseLabel: "bed_frame_base" };
  }

  // Cols 16-22, Rows 0-7: Plants, Lighting & Wall Decor
  if (c >= 16 && c <= 17 && r === 0) return { category: "decoration", type: "plant", baseLabel: "plant_potted" };
  if (c === 18 && r === 0) return { category: "decoration", type: "item", baseLabel: "scroll_map" };
  if (c >= 16 && c <= 18 && r >= 1 && r <= 2) return { category: "decoration", type: "decoration", baseLabel: "hanging_banner" };
  if (c >= 16 && c <= 18 && r === 3) return { category: "item", type: "item", baseLabel: "pottery_container" };
  if (c >= 16 && c <= 18 && r >= 4 && r <= 5) return { category: "lighting", type: "lighting", baseLabel: "lamp_crystal" };
  if (c >= 16 && c <= 18 && r >= 6 && r <= 7) return { category: "lighting", type: "lighting", baseLabel: "candlestick_small" };

  if (c === 19 && r === 0) return { category: "decoration", type: "item", baseLabel: "scroll_map" };
  if (c >= 20 && c <= 21 && r === 0) return { category: "lighting", type: "lighting", baseLabel: "candelabra_wall_silver" };
  if (c === 22 && r <= 1) {
    const mpName = `hanging_lantern_${c}`;
    const end = r === 0 ? "top" as const : "bottom" as const;
    return { category: "lighting", type: "lighting", baseLabel: r === 0 ? "hanging_lantern_top" : "hanging_lantern_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 19 && c <= 21 && r === 1) return { category: "lighting", type: "lighting", baseLabel: "candelabra_wall_gold" };
  if (c >= 19 && c <= 22 && r >= 2 && r <= 5) return { category: "lighting", type: "lighting", baseLabel: "candelabra_tall" };
  if (c >= 19 && c <= 22 && r >= 6 && r <= 7) return { category: "lighting", type: "lighting", baseLabel: "torch_wall" };

  // Cols 23-26, Rows 0-7: Curtains
  if (c >= 23 && c <= 24 && r <= 3) {
    const mpName = `curtain_orange_r${Math.floor(r / 2)}_${c}`;
    const end = r % 2 === 0 ? "top" as const : "bottom" as const;
    return { category: "window", type: "window", baseLabel: r % 2 === 0 ? "curtain_orange_top" : "curtain_orange_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 25 && c <= 26 && r <= 3) {
    const mpName = `curtain_blue_r${Math.floor(r / 2)}_${c}`;
    const end = r % 2 === 0 ? "top" as const : "bottom" as const;
    return { category: "window", type: "window", baseLabel: r % 2 === 0 ? "curtain_blue_top" : "curtain_blue_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 23 && c <= 24 && r >= 4 && r <= 7) {
    const mpName = `curtain_green_r${Math.floor((r - 4) / 2)}_${c}`;
    const end = r % 2 === 0 ? "top" as const : "bottom" as const;
    return { category: "window", type: "window", baseLabel: r % 2 === 0 ? "curtain_green_top" : "curtain_green_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 25 && c <= 26 && r >= 4 && r <= 7) {
    const mpName = `curtain_grey_r${Math.floor((r - 4) / 2)}_${c}`;
    const end = r % 2 === 0 ? "top" as const : "bottom" as const;
    return { category: "window", type: "window", baseLabel: r % 2 === 0 ? "curtain_grey_top" : "curtain_grey_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }

  // --- Rows 9 to 11: Rugs, Sofas, Ladders, Shields, Piano & Fireplaces ---

  // Cols 0-15, Rows 9-11: Rugs & Carpets
  if (c <= 3 && r >= 9 && r <= 11) return { category: "ground", type: "ground", baseLabel: "rug_patterned_orange" };
  if (c >= 4 && c <= 7 && r >= 9 && r <= 11) return { category: "ground", type: "ground", baseLabel: "rug_bordered_red" };
  if (c >= 8 && c <= 11 && r >= 9 && r <= 11) return { category: "ground", type: "ground", baseLabel: "rug_patterned_green" };
  if (c >= 12 && c <= 15 && r >= 9 && r <= 11) return { category: "ground", type: "ground", baseLabel: "rug_bordered_green" };

  // Cols 16-20, Rows 8-11: Large Sofas
  if (c >= 16 && c <= 18 && r >= 8 && r <= 11) return { category: "chair", type: "chair", baseLabel: "sofa_large_orange" };
  if (c >= 19 && c <= 20 && r >= 8 && r <= 11) return { category: "chair", type: "chair", baseLabel: "sofa_large_green" };

  // Col 21, Rows 8-11: Ladder
  if (c === 21 && r >= 8 && r <= 11) return { category: "stairs", type: "stairs", baseLabel: "ladder_wood" };

  // Col 22, Rows 8-11: Shields
  if (c === 22 && r >= 8 && r <= 11) return { category: "decoration", type: "item", baseLabel: "wall_shield" };

  // Cols 23-26, Rows 8-9: Piano & Stone Fireplace
  if (c >= 23 && c <= 24 && r >= 8 && r <= 9) {
    const mpName = `piano_grand_r${r}`;
    const end = c === 23 ? "left" as const : "right" as const;
    return { category: "decoration", type: "decoration", baseLabel: r === 8 ? "piano_grand_keys" : "piano_grand_bench", multipart: { type: "linear-end", multipartName: mpName, orientation: "horizontal", end } };
  }
  if (c >= 25 && c <= 26 && r >= 8 && r <= 9) {
    const mpName = `fireplace_stone_r${r}`;
    const end = c === 25 ? "left" as const : "right" as const;
    return { category: "hearth", type: "hearth", baseLabel: r === 8 ? "fireplace_stone_top" : "fireplace_stone_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "horizontal", end } };
  }

  // Cols 23-26, Rows 10-11: Sideboard & Brick Fireplace
  if (c >= 23 && c <= 24 && r >= 10 && r <= 11) return { category: "table", type: "table", baseLabel: "sideboard_wood" };
  if (c >= 25 && c <= 26 && r >= 10 && r <= 11) {
    const mpName = `fireplace_brick_r${r}`;
    const end = c === 25 ? "left" as const : "right" as const;
    return { category: "hearth", type: "hearth", baseLabel: r === 10 ? "fireplace_brick_top" : "fireplace_brick_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "horizontal", end } };
  }

  // --- Rows 12 to 17: Kitchen Counters, Storage, Pictures, Wardrobes ---

  // Cols 0-8, Rows 12-17: Kitchen Counters
  if (c <= 8 && r >= 12 && r <= 17) {
    if (c === 0) return { category: "storage", type: "storage", baseLabel: "kitchen_counter_left" };
    if (c === 1 || c === 2) return { category: "storage", type: "storage", baseLabel: "kitchen_counter_plain" };
    if (c === 3) return { category: "storage", type: "storage", baseLabel: "kitchen_counter_cutting_board" };
    if (c === 4) return { category: "storage", type: "storage", baseLabel: "kitchen_counter_plates" };
    if (c === 5) return { category: "storage", type: "storage", baseLabel: "kitchen_counter_oil_bottles" };
    if (c === 6) return { category: "storage", type: "storage", baseLabel: "kitchen_counter_potion_jars" };
    if (c === 7) return { category: "storage", type: "storage", baseLabel: "kitchen_counter_food" };
    if (c === 8) return { category: "plumbing", type: "plumbing", baseLabel: "kitchen_counter_sink" };
  }

  // Cols 9-11, Rows 12-17: Kitchen Corner Counters & Island
  if (c >= 9 && c <= 11 && r >= 12 && r <= 17) {
    if (c === 9 && r <= 13) return { category: "plumbing", type: "plumbing", baseLabel: "kitchen_sink_basin" };
    return { category: "storage", type: "storage", baseLabel: "kitchen_counter_island" };
  }

  // Cols 12-13, Rows 12-17: Bar Counters
  if (c >= 12 && c <= 13 && r >= 12 && r <= 17) {
    return { category: "table", type: "table", baseLabel: "bar_counter_wood" };
  }

  // Cols 14-15, Rows 12-17: Stools, Chests, Stoves, Safes
  if (c >= 14 && c <= 15 && r === 12) return { category: "chair", type: "chair", baseLabel: "stool_padded_green" };
  if (c >= 14 && c <= 15 && r === 13) return { category: "storage", type: "storage", baseLabel: "chest_small_wood" };
  if (c >= 14 && c <= 15 && r >= 14 && r <= 15) return { category: "hearth", type: "hearth", baseLabel: "stove_iron" };
  if (c >= 14 && c <= 15 && r >= 16 && r <= 17) return { category: "storage", type: "storage", baseLabel: "safe_iron" };

  // Cols 16-22, Rows 12-17: Pictures, Paintings, Maps, Mirrors
  if (c >= 16 && c <= 18 && r >= 12 && r <= 13) return { category: "decoration", type: "decoration", baseLabel: "picture_small_framed" };
  if (c >= 19 && c <= 21 && r >= 12 && r <= 13) return { category: "decoration", type: "decoration", baseLabel: "painting_medium_framed" };
  if (c >= 16 && c <= 18 && r >= 14 && r <= 17) return { category: "decoration", type: "decoration", baseLabel: "tapestry_wide" };
  if (c >= 19 && c <= 21 && r >= 14 && r <= 17) return { category: "decoration", type: "decoration", baseLabel: "painting_tall_framed" };
  if (c === 22 && r >= 12 && r <= 17) {
    const mpName = `mirror_tall_r${Math.floor((r - 12) / 2)}_${c}`;
    const end = r % 2 === 0 ? "top" as const : "bottom" as const;
    return { category: "decoration", type: "decoration", baseLabel: r % 2 === 0 ? "mirror_tall_top" : "mirror_tall_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }

  // Cols 23-26, Rows 12-17: Wardrobes & Closets
  if (c >= 23 && c <= 24 && r >= 12 && r <= 13) {
    const mpName = `wardrobe_curtain_orange_${c}`;
    const end = r === 12 ? "top" as const : "bottom" as const;
    return { category: "storage", type: "storage", baseLabel: r === 12 ? "wardrobe_curtain_orange_top" : "wardrobe_curtain_orange_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 25 && c <= 26 && r >= 12 && r <= 13) {
    const mpName = `wardrobe_open_wood_${c}`;
    const end = r === 12 ? "top" as const : "bottom" as const;
    return { category: "storage", type: "storage", baseLabel: r === 12 ? "wardrobe_open_wood_top" : "wardrobe_open_wood_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 23 && c <= 24 && r >= 14 && r <= 15) {
    const mpName = `dresser_wood_${c}`;
    const end = r === 14 ? "top" as const : "bottom" as const;
    return { category: "storage", type: "storage", baseLabel: r === 14 ? "dresser_wood_top" : "dresser_wood_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 25 && c <= 26 && r >= 14 && r <= 15) {
    const mpName = `wardrobe_closed_wood_${c}`;
    const end = r === 14 ? "top" as const : "bottom" as const;
    return { category: "storage", type: "storage", baseLabel: r === 14 ? "wardrobe_closed_wood_top" : "wardrobe_closed_wood_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 23 && c <= 24 && r >= 16 && r <= 17) {
    const mpName = `wardrobe_curtain_green_${c}`;
    const end = r === 16 ? "top" as const : "bottom" as const;
    return { category: "storage", type: "storage", baseLabel: r === 16 ? "wardrobe_curtain_green_top" : "wardrobe_curtain_green_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }
  if (c >= 25 && c <= 26 && r >= 16 && r <= 17) {
    const mpName = `wardrobe_double_wood_${c}`;
    const end = r === 16 ? "top" as const : "bottom" as const;
    return { category: "storage", type: "storage", baseLabel: r === 16 ? "wardrobe_double_wood_top" : "wardrobe_double_wood_bottom", multipart: { type: "linear-end", multipartName: mpName, orientation: "vertical", end } };
  }

  // Fallback if cell is non-empty but missed by specific cases
  return { category: "miscellaneous", type: "miscellaneous", baseLabel: "indoors_prop" };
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
