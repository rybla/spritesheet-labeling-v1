import { loadSpritesheetDirectory, Info, SpriteType, Multipart } from "../src/lib.ts";
import { PNG } from "pngjs";
import fs from "fs";
import path from "path";

const dirpath = "./assets/spritesheets/roguelike/city";
const spritesheetPath = path.join(dirpath, "spritesheet.png");
const infoPath = path.join(dirpath, "info.json");

const imageBuffer = fs.readFileSync(spritesheetPath);
const png = PNG.sync.read(imageBuffer);

const size = 16;
const margin = 1;

const cols = Math.floor((png.width + margin) / (size + margin)); // 37
const rows = Math.floor((png.height + margin) / (size + margin)); // 28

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

function classifyCityCell(c: number, r: number): Classification {
  // --- Rows 0 to 3: Roofs & Rooftop Utilities ---
  if (r <= 3) {
    if (c <= 7) return { category: "roof", type: "roof", baseLabel: "red_roof" };
    if (c >= 8 && c <= 15) return { category: "roof", type: "roof", baseLabel: "slate_roof" };
    if (c >= 16 && c <= 23) return { category: "roof", type: "roof", baseLabel: "metal_roof" };
    if (c >= 24 && c <= 31) return { category: "roof", type: "roof", baseLabel: "sandstone_roof" };
    if (c >= 32 && c <= 34) {
      if (r === 3) return { category: "storage", type: "storage", baseLabel: "rooftop_container" };
      return { category: "roof", type: "roof", baseLabel: "grass_roof" };
    }
    if (c >= 35 && c <= 36) {
      if (r <= 1) return { category: "machinery", type: "mechanism", baseLabel: "rooftop_hvac" };
      return { category: "machinery", type: "mechanism", baseLabel: "rooftop_vent" };
    }
  }

  // --- Rows 4 to 6: Steel Girders, Wall Bases, Windows, Garage Doors, Pool, Planters ---
  if (r >= 4 && r <= 6) {
    if (r === 4 && c <= 11) return { category: "structure", type: "wall", baseLabel: "steel_beam" };
    if (c <= 3 && r >= 5) return { category: "wall", type: "wall", baseLabel: "red_brick_wall" };
    if (c >= 4 && c <= 7 && r >= 5) return { category: "wall", type: "wall", baseLabel: "concrete_wall" };
    if (c >= 8 && c <= 11 && r >= 5) return { category: "wall", type: "wall", baseLabel: "tan_wall" };

    if (c >= 12 && c <= 15) {
      if (r === 4) return { category: "window", type: "window", baseLabel: "green_glass_window" };
      if (r === 5) return { category: "window", type: "window", baseLabel: "blue_glass_window" };
      return { category: "window", type: "window", baseLabel: "glass_panel_window" };
    }

    if (c >= 16 && c <= 19) {
      if (r === 4 && c <= 17) return { category: "door", type: "door", baseLabel: "arched_entrance_top" };
      if (r === 4 && c >= 18) return { category: "stairs", type: "stairs", baseLabel: "entrance_stairs" };
      return { category: "door", type: "door", baseLabel: "glass_entrance" };
    }

    if (c >= 20 && c <= 22) {
      const mpName = `metal_garage_door_${c}`;
      const orientation = "vertical" as const;
      const end = r === 4 ? ("top" as const) : r === 6 ? ("bottom" as const) : undefined;
      const mp: Multipart = end
        ? { type: "linear-end", multipartName: mpName, orientation, end }
        : { type: "linear-end", multipartName: mpName };
      return { category: "door", type: "door", baseLabel: "metal_garage_door", multipart: mp };
    }

    if (c === 23) return { category: "utility", type: "mechanism", baseLabel: "electric_meter_box" };
    if (c >= 24 && c <= 25 && r <= 6) {
      if (c === 25 && r === 4) return { category: "ground", type: "ground", baseLabel: "green_tile" };
      return { category: "market", type: "table", baseLabel: "market_stall_small" };
    }

    if (c >= 26 && c <= 30) return { category: "water", type: "water-surface", baseLabel: "city_pool" };
    if (c >= 31 && c <= 33) return { category: "vegetation", type: "plant", baseLabel: "green_planter_box" };
    if (c >= 34 && c <= 36) return { category: "vegetation", type: "plant", baseLabel: "teal_planter_box" };
  }

  // --- Rows 7 to 13: Main Facades, Awnings, Signs, Trees & Street Props ---
  if (r >= 7 && r <= 12) {
    if (c <= 3) return { category: "wall", type: "wall", baseLabel: "red_brick_facade" };
    if (c >= 4 && c <= 7) return { category: "wall", type: "wall", baseLabel: "concrete_facade" };
    if (c >= 8 && c <= 11) return { category: "wall", type: "wall", baseLabel: "tan_facade" };
    if (c >= 12 && c <= 15) return { category: "wall", type: "window", baseLabel: "blue_glass_facade" };
    if (c >= 16 && c <= 19) return { category: "wall", type: "window", baseLabel: "light_glass_facade" };
    if (c >= 20 && c <= 21) return { category: "door", type: "door", baseLabel: "stone_arch_entrance" };
    if (c >= 22 && c <= 23) return { category: "door", type: "door", baseLabel: "wooden_archway" };

    if (r === 7) {
      if (c >= 24 && c <= 25) return { category: "roof", type: "roof", baseLabel: "small_striped_awning" };
      if (c >= 26 && c <= 27) return { category: "sign", type: "ui", baseLabel: "store_sign" };
      if (c === 28) return { category: "vendor", type: "mechanism", baseLabel: "vending_machine" };
      if (c >= 29 && c <= 30) return { category: "item", type: "item", baseLabel: "drink_can" };
    }

    if (r >= 7 && r <= 9 && c >= 31 && c <= 33) return { category: "vegetation", type: "plant", baseLabel: "brick_planter" };
    if (r >= 7 && r <= 8 && c >= 34 && c <= 36) return { category: "sign", type: "lighting", baseLabel: "neon_sign" };
    if (r === 9 && c >= 34 && c <= 36) return { category: "storage", type: "storage", baseLabel: "trash_bag" };

    if (r >= 8 && r <= 12) {
      if (c >= 24 && c <= 27) {
        const mpName = `green_awning_row_${r}`;
        const end = c === 24 ? ("left" as const) : c === 27 ? ("right" as const) : undefined;
        const mp: Multipart = end
          ? { type: "linear-end", multipartName: mpName, orientation: "horizontal", end }
          : { type: "linear-end", multipartName: mpName };
        return { category: "roof", type: "roof", baseLabel: "green_store_awning", multipart: mp };
      }
      if (c >= 28 && c <= 30) {
        const mpName = `orange_awning_row_${r}`;
        const end = c === 28 ? ("left" as const) : c === 30 ? ("right" as const) : undefined;
        const mp: Multipart = end
          ? { type: "linear-end", multipartName: mpName, orientation: "horizontal", end }
          : { type: "linear-end", multipartName: mpName };
        return { category: "roof", type: "roof", baseLabel: "orange_store_awning", multipart: mp };
      }
      if (c >= 31 && c <= 36) return { category: "vegetation", type: "tree", baseLabel: "potted_city_tree" };
    }
  }

  if (r === 13) {
    if (c <= 3) return { category: "lighting", type: "lighting", baseLabel: "wall_lantern" };
    if (c >= 4 && c <= 7) {
      const mpName = "clothesline_row13";
      const end = c === 4 ? ("left" as const) : c === 7 ? ("right" as const) : undefined;
      const mp: Multipart = end
        ? { type: "linear-end", multipartName: mpName, orientation: "horizontal", end }
        : { type: "linear-end", multipartName: mpName };
      return { category: "decoration", type: "decoration", baseLabel: "clothesline", multipart: mp };
    }
    if (c >= 8 && c <= 9) return { category: "fence", type: "fence", baseLabel: "wooden_post" };
    if (c >= 10 && c <= 11) return { category: "storage", type: "storage", baseLabel: "metal_trash_can" };
    if (c >= 12 && c <= 13) return { category: "storage", type: "storage", baseLabel: "city_dumpster" };
    if (c >= 14 && c <= 15) return { category: "storage", type: "storage", baseLabel: "oil_drum" };
    if (c >= 16 && c <= 17) return { category: "plumbing", type: "plumbing", baseLabel: "fire_hydrant" };
    if (c >= 18 && c <= 19) return { category: "storage", type: "storage", baseLabel: "post_mailbox" };
    if (c >= 20 && c <= 21) return { category: "item", type: "item", baseLabel: "street_tool" };
    if (c >= 22 && c <= 23) return { category: "sign", type: "decoration", baseLabel: "street_sign_post" };
    if (c >= 24 && c <= 27) return { category: "market", type: "table", baseLabel: "green_store_counter" };
    if (c >= 28 && c <= 30) return { category: "market", type: "table", baseLabel: "orange_store_counter" };
    if (c >= 31 && c <= 36) return { category: "vegetation", type: "plant", baseLabel: "potted_tree_pot" };
  }

  // --- Rows 14 to 18: Lights, Poles, Benches, Fences, Food Carts & Green Car ---
  if (r >= 14 && r <= 18) {
    if (c <= 3) {
      if (r === 14) return { category: "lighting", type: "lighting", baseLabel: "traffic_light" };
      return { category: "lighting", type: "lighting", baseLabel: "street_light_pole" };
    }
    if (c >= 4 && c <= 7) return { category: "utility", type: "mechanism", baseLabel: "utility_pole" };
    if (c >= 8 && c <= 11) return { category: "lighting", type: "lighting", baseLabel: "double_street_lamp" };

    if (c >= 12 && c <= 15) {
      if (r === 14 && c <= 13) return { category: "storage", type: "storage", baseLabel: "cardboard_box" };
      if (r === 14 && c >= 14) return { category: "barrier", type: "barrier", baseLabel: "traffic_cone" };
      return { category: "storage", type: "storage", baseLabel: "wooden_crate_stack" };
    }

    if (c >= 16 && c <= 19 && r <= 16) return { category: "furniture", type: "chair", baseLabel: "park_bench" };
    if (c >= 20 && c <= 24 && r <= 16) return { category: "fence", type: "fence", baseLabel: "wooden_picket_fence" };

    if (r >= 17 && r <= 18) {
      if (c >= 16 && c <= 18) return { category: "fence", type: "fence", baseLabel: "chainlink_fence" };
      if (c >= 19 && c <= 24) return { category: "fence", type: "fence", baseLabel: "metal_security_fence" };
    }

    if (c >= 25 && c <= 27) return { category: "window", type: "window", baseLabel: "framed_shop_window" };
    if (c >= 28 && c <= 30) return { category: "door", type: "door", baseLabel: "tall_glass_door" };

    if (c >= 31 && c <= 36 && r <= 15) {
      if (c <= 33) return { category: "vendor", type: "table", baseLabel: "food_cart" };
      return { category: "vendor", type: "table", baseLabel: "umbrella_food_cart" };
    }

    if (c >= 31 && c <= 36 && r >= 16) {
      const group = c <= 33 ? "a" : "b";
      const mpName = `green_car_${group}_row_${r}`;
      const end = (c === 31 || c === 34) ? ("left" as const) : (c === 33 || c === 36) ? ("right" as const) : undefined;
      const mp: Multipart = end
        ? { type: "linear-end", multipartName: mpName, orientation: "horizontal", end }
        : { type: "linear-end", multipartName: mpName };
      return { category: "vehicle", type: "mechanism", baseLabel: "green_car", multipart: mp };
    }
  }

  // --- Rows 19 to 20: Sidewalks, Road Markings, Fence Base, Glass Lower Base & Green Car Chassis ---
  if (r >= 19 && r <= 20) {
    if (c <= 2) return { category: "ground", type: "ground", baseLabel: "grey_sidewalk" };
    if (c >= 3 && c <= 5) return { category: "ground", type: "ground", baseLabel: "beige_sidewalk" };
    if (c >= 6 && c <= 8) return { category: "ground", type: "ground", baseLabel: "stone_paver_sidewalk" };
    if (c >= 9 && c <= 15) return { category: "road", type: "ground", baseLabel: "road_line_marking" };
    if (c >= 16 && c <= 19) return { category: "fence", type: "fence", baseLabel: "chainlink_fence_base" };
    if (c >= 20 && c <= 24) return { category: "fence", type: "fence", baseLabel: "metal_fence_base" };
    if (c >= 25 && c <= 27) return { category: "window", type: "window", baseLabel: "shop_window_base" };
    if (c >= 28 && c <= 30) return { category: "door", type: "door", baseLabel: "glass_door_base" };
    if (c >= 31 && c <= 36) return { category: "vehicle", type: "mechanism", baseLabel: "green_car_chassis" };
  }

  // --- Rows 21 to 24: Curbs, Crosswalks, Symbols, Damaged Windows/Concrete, Office Doors & Grey Car ---
  if (r >= 21 && r <= 24) {
    if (c >= 31 && c <= 36) {
      if (r <= 23) {
        const group = c <= 33 ? "a" : "b";
        const mpName = `grey_car_${group}_row_${r}`;
        const end = (c === 31 || c === 34) ? ("left" as const) : (c === 33 || c === 36) ? ("right" as const) : undefined;
        const mp: Multipart = end
          ? { type: "linear-end", multipartName: mpName, orientation: "horizontal", end }
          : { type: "linear-end", multipartName: mpName };
        return { category: "vehicle", type: "mechanism", baseLabel: "grey_car", multipart: mp };
      }
      return { category: "vehicle", type: "mechanism", baseLabel: "orange_car" };
    }

    if (c <= 2 && r <= 23) return { category: "ground", type: "ground", baseLabel: "grey_curb_drain" };
    if (c >= 3 && c <= 5 && r <= 23) return { category: "ground", type: "ground", baseLabel: "tan_curb" };
    if (c >= 6 && c <= 8 && r <= 23) return { category: "ground", type: "ground", baseLabel: "light_curb" };

    if (c >= 9 && c <= 18 && r <= 23) return { category: "road", type: "ground", baseLabel: "asphalt_crosswalk" };
    if (c === 19) return { category: "road", type: "ground", baseLabel: "road_arrow_marking" };

    if (r === 24) {
      if (c <= 8) return { category: "ground", type: "ground", baseLabel: "city_terrain_transition" };
      if (c >= 9 && c <= 15) return { category: "road", type: "ground", baseLabel: "road_symbol" };
      if (c >= 16 && c <= 18) return { category: "road", type: "ground", baseLabel: "asphalt_road_tile" };
      if (c >= 20 && c <= 23) return { category: "wall", type: "wall", baseLabel: "tiled_storefront_base" };
      if (c >= 24 && c <= 27) return { category: "door", type: "door", baseLabel: "glass_door_bottom" };
      if (c >= 28 && c <= 30) return { category: "door", type: "door", baseLabel: "dark_door_bottom" };
    }

    if (c >= 20 && c <= 21 && r <= 23) return { category: "ground", type: "ground", baseLabel: "cracked_pavement" };
    if (c >= 22 && c <= 23 && r <= 23) return { category: "window", type: "window", baseLabel: "damaged_glass_window" };
    if (c >= 24 && c <= 27 && r <= 23) {
      const pair = c <= 25 ? "left" : "right";
      const mpName = `office_double_door_${pair}_row_${r}`;
      const end = (c === 24 || c === 26) ? ("left" as const) : ("right" as const);
      const mp: Multipart = { type: "linear-end", multipartName: mpName, orientation: "horizontal", end };
      return { category: "door", type: "door", baseLabel: "office_double_glass_door", multipart: mp };
    }
    if (c >= 28 && c <= 30 && r <= 23) return { category: "door", type: "door", baseLabel: "security_dark_door" };
  }

  // --- Rows 25 to 27: City Lawn Grass, City Garden Dirt, Storefront Base, Metal Doors & Orange Car ---
  if (r >= 25 && r <= 27) {
    if (c >= 31 && c <= 36) {
      const group = c <= 33 ? "a" : "b";
      const mpName = `orange_car_${group}_row_${r}`;
      const end = (c === 31 || c === 34) ? ("left" as const) : (c === 33 || c === 36) ? ("right" as const) : undefined;
      const mp: Multipart = end
        ? { type: "linear-end", multipartName: mpName, orientation: "horizontal", end }
        : { type: "linear-end", multipartName: mpName };
      return { category: "vehicle", type: "mechanism", baseLabel: "orange_car", multipart: mp };
    }

    if (c <= 8) return { category: "ground", type: "ground", baseLabel: "city_lawn_grass" };
    if (c >= 9 && c <= 19) return { category: "ground", type: "ground", baseLabel: "city_garden_dirt" };

    if (r === 25) {
      if (c >= 20 && c <= 23) return { category: "wall", type: "wall", baseLabel: "storefront_base_tile" };
      if (c >= 24 && c <= 27) return { category: "door", type: "door", baseLabel: "office_door_threshold" };
      if (c >= 28 && c <= 30) return { category: "door", type: "door", baseLabel: "dark_door_threshold" };
    }

    if (r >= 26 && r <= 27) {
      if (c >= 20 && c <= 21) return { category: "door", type: "door", baseLabel: "wooden_city_door" };
      if (c >= 22 && c <= 23) return { category: "door", type: "door", baseLabel: "green_metal_door" };
      if (c >= 24 && c <= 25) return { category: "door", type: "door", baseLabel: "orange_metal_door" };
      if (c >= 26 && c <= 27) return { category: "door", type: "door", baseLabel: "grey_metal_door" };
      if (c >= 28 && c <= 30) return { category: "door", type: "door", baseLabel: "security_shutter" };
    }
  }

  return { category: "miscellaneous", type: "miscellaneous", baseLabel: "city_sprite" };
}

const labels: any[] = [];
const counters: Record<string, number> = {};

for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (!isCellNonEmpty(c, r)) continue;

    const classification = classifyCityCell(c, r);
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

// Validate schema using loadSpritesheetDirectory
try {
  const loaded = loadSpritesheetDirectory(dirpath);
  console.log(`Successfully validated info.json with loadSpritesheetDirectory! Total labels validated: ${loaded.info.labels?.length}`);
} catch (err) {
  console.error("Validation error:", err);
  process.exit(1);
}
