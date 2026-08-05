import fs from "fs";
import path from "path";
import Schema from "typebox/schema";
import { Info, type Spritesheet } from "common";

export * from "common";

export function loadSpritesheetDirectory(dirpath: string): Spritesheet {
  return {
    info: Schema.Compile(Info).Parse(
      JSON.parse(
        fs.readFileSync(path.join(dirpath, "info.json"), {
          encoding: "utf-8",
        }),
      ),
    ),
    image: fs.readFileSync(path.join(dirpath, "spritesheet.png")),
  };
}
