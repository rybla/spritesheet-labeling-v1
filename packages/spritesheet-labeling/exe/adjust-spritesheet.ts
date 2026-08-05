import { loadSpritesheetDirectory } from "@/lib";
import { argument, integer, object, option } from "@optique/core";
import * as optique from "@optique/run";
import fs from "fs";
import path from "path";
import { PNG } from "pngjs";

const args = optique.run(
  object({
    margin: option("--margin", integer({ min: 0 })),
    input: argument(optique.path({ type: "directory", mustExist: true })),
  }),
  { help: "both" },
);

const outputDirectory = [args.input, `margin=${args.margin}`].join("--");

const spritesheet = loadSpritesheetDirectory(args.input);

const size = spritesheet.info.size;
const originalMargin = spritesheet.info.margin;
const targetMargin = args.margin !== undefined ? args.margin : originalMargin;

// Parse the original spritesheet image
const srcImg = PNG.sync.read(spritesheet.image);

// Calculate grid dimensions (number of columns and rows)
const cols = Math.floor(
  (srcImg.width + originalMargin) / (size + originalMargin),
);
const rows = Math.floor(
  (srcImg.height + originalMargin) / (size + originalMargin),
);

if (cols <= 0 || rows <= 0) {
  throw new Error(`Invalid spritesheet dimensions: cols=${cols}, rows=${rows}`);
}

// Calculate dimensions for the new spritesheet
const newWidth = cols * size + (cols - 1) * targetMargin;
const newHeight = rows * size + (rows - 1) * targetMargin;

// Create target image
const dstImg = new PNG({
  width: newWidth,
  height: newHeight,
});

// Copy each sprite's pixels from src to dst
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const srcX = c * (size + originalMargin);
    const srcY = r * (size + originalMargin);

    const dstX = c * (size + targetMargin);
    const dstY = r * (size + targetMargin);

    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        const srcPixelX = srcX + dx;
        const srcPixelY = srcY + dy;
        const dstPixelX = dstX + dx;
        const dstPixelY = dstY + dy;

        if (
          srcPixelX >= 0 &&
          srcPixelX < srcImg.width &&
          srcPixelY >= 0 &&
          srcPixelY < srcImg.height &&
          dstPixelX >= 0 &&
          dstPixelX < newWidth &&
          dstPixelY >= 0 &&
          dstPixelY < newHeight
        ) {
          const srcIdx = 4 * (srcPixelY * srcImg.width + srcPixelX);
          const dstIdx = 4 * (dstPixelY * newWidth + dstPixelX);

          dstImg.data[dstIdx] = srcImg.data[srcIdx] ?? 0;
          dstImg.data[dstIdx + 1] = srcImg.data[srcIdx + 1] ?? 0;
          dstImg.data[dstIdx + 2] = srcImg.data[srcIdx + 2] ?? 0;
          dstImg.data[dstIdx + 3] = srcImg.data[srcIdx + 3] ?? 0;
        }
      }
    }
  }
}

// Ensure the output directory exists
fs.mkdirSync(outputDirectory, { recursive: true });

// Write the new info.json
const newInfo = {
  size: size,
  margin: targetMargin,
};
fs.writeFileSync(
  path.join(outputDirectory, "info.json"),
  JSON.stringify(newInfo, null, 2) + "\n",
  "utf-8",
);

// Write the new spritesheet image
const outBuffer = PNG.sync.write(dstImg);
fs.writeFileSync(path.join(outputDirectory, "spritesheet.png"), outBuffer);

console.log(`Successfully adjusted spritesheet!`);
console.log(
  `- Original dimensions: ${srcImg.width}x${srcImg.height} (margin: ${originalMargin})`,
);
console.log(
  `- Target dimensions: ${newWidth}x${newHeight} (margin: ${targetMargin})`,
);
console.log(`- Saved to directory: ${outputDirectory}`);
