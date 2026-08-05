import { loadSpritesheetDirectory } from "../src/lib.ts";
import { PNG } from "pngjs";
import fs from "fs";

const spritesheet = loadSpritesheetDirectory("./assets/spritesheets/roguelike/rpg");
const png = PNG.sync.read(spritesheet.image);

const { size, margin } = spritesheet.info;
const cols = Math.floor((png.width + margin) / (size + margin));
const rows = Math.floor((png.height + margin) / (size + margin));

console.log(`Grid dimensions: ${cols} cols x ${rows} rows (total ${cols * rows} cells)`);

let nonTransparentCount = 0;
const cells: { x: number; y: number; pxX: number; pxY: number; empty: boolean; opaquePixels: number }[] = [];

for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const pxX = c * (size + margin);
    const pxY = r * (size + margin);
    
    let opaquePixels = 0;
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        const idx = 4 * ((pxY + dy) * png.width + (pxX + dx));
        const alpha = png.data[idx + 3];
        if (alpha > 0) {
          opaquePixels++;
        }
      }
    }
    const empty = opaquePixels === 0;
    if (!empty) nonTransparentCount++;
    cells.push({ x: c, y: r, pxX, pxY, empty, opaquePixels });
  }
}

console.log(`Non-empty sprites: ${nonTransparentCount} / ${cols * rows}`);
