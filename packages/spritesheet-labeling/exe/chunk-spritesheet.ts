import { loadSpritesheetDirectory } from "@/lib";
import { argument, integer, object, option } from "@optique/core";
import * as optique from "@optique/run";
import fs from "fs";
import path from "path";
import { PNG } from "pngjs";

const args = optique.run(
  object({
    size: option("--size", integer({ min: 0 })),
    input: argument(optique.path({ type: "directory", mustExist: true })),
  }),
  { help: "both" },
);

const outputDirectory = (i: number) =>
  [args.input, `chunk=${args.size}`, `item=${i}`].join("--");

const spritesheet = loadSpritesheetDirectory(args.input);

if (args.size === undefined) {
  throw new Error("Please specify the maximum items per chunk using --size <number>");
}

if (args.size <= 0) {
  throw new Error("The chunk --size must be at least 1.");
}

const size = spritesheet.info.size;
const originalMargin = spritesheet.info.margin;

// Parse the original spritesheet image
const srcImg = PNG.sync.read(spritesheet.image);

// Calculate grid dimensions (number of columns and rows) of sprites in the source image
const cols = Math.floor(
  (srcImg.width + originalMargin) / (size + originalMargin),
);
const rows = Math.floor(
  (srcImg.height + originalMargin) / (size + originalMargin),
);

if (cols <= 0 || rows <= 0) {
  throw new Error(`Invalid spritesheet dimensions: cols=${cols}, rows=${rows}`);
}

// A square chunk with *at most* args.size items will have dimension C x C, where C * C <= args.size.
// Thus, C = Math.floor(Math.sqrt(args.size)).
const C = Math.floor(Math.sqrt(args.size));
if (C <= 0) {
  throw new Error(
    `A square chunk requires at least a 1x1 grid (size must be >= 1). Given size: ${args.size}`,
  );
}

// Calculate the number of chunks horizontally and vertically
const chunkCols = Math.ceil(cols / C);
const chunkRows = Math.ceil(rows / C);
const numChunks = chunkCols * chunkRows;

console.log(`Splitting ${cols}x${rows} spritesheet into ${numChunks} square chunks of ${C}x${C} (at most ${C * C} items each)...`);

for (let i = 0; i < numChunks; i++) {
  const chunkRow = Math.floor(i / chunkCols);
  const chunkCol = i % chunkCols;

  const c_start = chunkCol * C;
  const r_start = chunkRow * C;

  // Each chunk is physically square and represents a C x C grid of sprite slots
  const newWidth = C * size + (C - 1) * originalMargin;
  const newHeight = C * size + (C - 1) * originalMargin;

  // Create target image initialized to transparent
  const dstImg = new PNG({
    width: newWidth,
    height: newHeight,
  });

  // Copy each sprite's pixels from src to dst for the sprites that fall within the bounds of this chunk
  for (let r_chunk = 0; r_chunk < C; r_chunk++) {
    for (let c_chunk = 0; c_chunk < C; c_chunk++) {
      const c = c_start + c_chunk;
      const r = r_start + r_chunk;

      // Only copy if the sprite exists in the original spritesheet
      if (c < cols && r < rows) {
        const srcX = c * (size + originalMargin);
        const srcY = r * (size + originalMargin);

        const dstX = c_chunk * (size + originalMargin);
        const dstY = r_chunk * (size + originalMargin);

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
  }

  const outDir = outputDirectory(i);
  fs.mkdirSync(outDir, { recursive: true });

  // Write the chunk's info.json
  const newInfo = {
    size: size,
    margin: originalMargin,
  };
  fs.writeFileSync(
    path.join(outDir, "info.json"),
    JSON.stringify(newInfo, null, 2) + "\n",
    "utf-8",
  );

  // Write the chunk's spritesheet.png
  const outBuffer = PNG.sync.write(dstImg);
  fs.writeFileSync(path.join(outDir, "spritesheet.png"), outBuffer);

  console.log(`- Saved chunk ${i} (${C}x${C} layout) to: ${outDir}`);
}

console.log("Successfully completed chunking spritesheet!");
