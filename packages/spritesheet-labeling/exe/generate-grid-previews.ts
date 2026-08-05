import { loadSpritesheetDirectory } from "../src/lib.ts";
import { PNG } from "pngjs";
import fs from "fs";
import path from "path";

// Simple 3x5 font for numbers 0-9 and some chars if needed
const FONT_3x5: Record<string, number[]> = {
  '0': [7,5,5,5,7],
  '1': [2,6,2,2,7],
  '2': [7,1,7,4,7],
  '3': [7,1,7,1,7],
  '4': [5,5,7,1,1],
  '5': [7,4,7,1,7],
  '6': [7,4,7,5,7],
  '7': [7,1,1,1,1],
  '8': [7,5,7,5,7],
  '9': [7,5,7,1,7],
  ':': [0,2,0,2,0],
  ',': [0,0,0,2,4],
  ' ': [0,0,0,0,0],
};

function drawText(png: PNG, text: string, startX: number, startY: number, r: number, g: number, b: number) {
  let curX = startX;
  for (const char of text) {
    const glyph = FONT_3x5[char] || FONT_3x5[' '];
    for (let row = 0; row < 5; row++) {
      const line = glyph[row];
      for (let col = 0; col < 3; col++) {
        if ((line & (1 << (2 - col))) !== 0) {
          const px = curX + col;
          const py = startY + row;
          if (px >= 0 && px < png.width && py >= 0 && py < png.height) {
            const idx = 4 * (py * png.width + px);
            png.data[idx] = r;
            png.data[idx + 1] = g;
            png.data[idx + 2] = b;
            png.data[idx + 3] = 255;
          }
        }
      }
    }
    curX += 4;
  }
}

const spritesheet = loadSpritesheetDirectory("./assets/spritesheets/roguelike/rpg");
const srcPng = PNG.sync.read(spritesheet.image);

const { size, margin } = spritesheet.info; // size 16, margin 1
const totalCols = Math.floor((srcPng.width + margin) / (size + margin)); // 57
const totalRows = Math.floor((srcPng.height + margin) / (size + margin)); // 31

const outDir = "./scratch/grid-previews";
fs.mkdirSync(outDir, { recursive: true });

// We will split into chunks of 10 rows x 57 cols
const rowsPerChunk = 10;
const numChunks = Math.ceil(totalRows / rowsPerChunk);

for (let chunk = 0; chunk < numChunks; chunk++) {
  const startRow = chunk * rowsPerChunk;
  const endRow = Math.min(totalRows, startRow + rowsPerChunk);
  const chunkRows = endRow - startRow;

  // Header height for column numbers: 16px
  // Left margin for row numbers: 20px
  // Each cell: size (16) + 1px grid line = 17px
  const headerH = 16;
  const leftW = 24;
  const cellW = size + 1;
  const cellH = size + 1;

  const outW = leftW + totalCols * cellW + 1;
  const outH = headerH + chunkRows * cellH + 1;

  const outPng = new PNG({ width: outW, height: outH });
  // Fill background with dark grey
  for (let i = 0; i < outPng.data.length; i += 4) {
    outPng.data[i] = 30;
    outPng.data[i + 1] = 30;
    outPng.data[i + 2] = 30;
    outPng.data[i + 3] = 255;
  }

  // Draw column headers (x coordinates)
  for (let c = 0; c < totalCols; c++) {
    const x = leftW + c * cellW;
    // Draw digit(s)
    const cStr = c.toString();
    if (cStr.length === 1) {
      drawText(outPng, cStr, x + 7, 5, 220, 220, 220);
    } else {
      drawText(outPng, cStr, x + 5, 5, 220, 220, 220);
    }
  }

  // Draw row headers & sprites
  for (let rLocal = 0; rLocal < chunkRows; rLocal++) {
    const r = startRow + rLocal;
    const y = headerH + rLocal * cellH;

    // Row label
    const rStr = r.toString();
    drawText(outPng, rStr, 2, y + 6, 255, 200, 100);

    for (let c = 0; c < totalCols; c++) {
      const cellX = leftW + c * cellW + 1;
      const cellY = y + 1;

      const srcX = c * (size + margin);
      const srcY = r * (size + margin);

      // Copy sprite pixels
      for (let dy = 0; dy < size; dy++) {
        for (let dx = 0; dx < size; dx++) {
          const srcIdx = 4 * ((srcY + dy) * srcPng.width + (srcX + dx));
          const dstIdx = 4 * ((cellY + dy) * outW + (cellX + dx));

          const sa = srcPng.data[srcIdx + 3];
          if (sa > 0) {
            // Draw sprite pixel over background grid tile
            outPng.data[dstIdx] = srcPng.data[srcIdx];
            outPng.data[dstIdx + 1] = srcPng.data[srcIdx + 1];
            outPng.data[dstIdx + 2] = srcPng.data[srcIdx + 2];
            outPng.data[dstIdx + 3] = 255;
          } else {
            // Checkerboard background for transparent pixels
            const checker = ((dx >> 2) + (dy >> 2)) % 2 === 0 ? 50 : 70;
            outPng.data[dstIdx] = checker;
            outPng.data[dstIdx + 1] = checker;
            outPng.data[dstIdx + 2] = checker;
            outPng.data[dstIdx + 3] = 255;
          }
        }
      }
    }
  }

  // Draw grid lines
  for (let c = 0; c <= totalCols; c++) {
    const x = leftW + c * cellW;
    for (let py = headerH; py < outH; py++) {
      const idx = 4 * (py * outW + x);
      outPng.data[idx] = 100;
      outPng.data[idx + 1] = 100;
      outPng.data[idx + 2] = 100;
      outPng.data[idx + 3] = 255;
    }
  }
  for (let rLocal = 0; rLocal <= chunkRows; rLocal++) {
    const y = headerH + rLocal * cellH;
    for (let px = leftW; px < outW; px++) {
      const idx = 4 * (y * outW + px);
      outPng.data[idx] = 100;
      outPng.data[idx + 1] = 100;
      outPng.data[idx + 2] = 100;
      outPng.data[idx + 3] = 255;
    }
  }

  const outFile = path.join(outDir, `rows_${startRow}-${endRow - 1}.png`);
  fs.writeFileSync(outFile, PNG.sync.write(outPng));
  console.log(`Saved ${outFile}`);
}
