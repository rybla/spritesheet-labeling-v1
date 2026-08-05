import Type from "typebox";

export type MultipartName = Type.Static<typeof MultipartName>;
const MultipartName = Type.String({
  description:
    "The name of the multipart sprite this part is in; all parts of the multipart sprite must have the same multipartName",
});

/**
 * Multipart sprite details
 */
export type Multipart = Type.Static<typeof Multipart>;
export const Multipart = Type.Union([
  Type.Object(
    {
      type: Type.Literal("linear-end"),
      multipartName: Type.String({
        description:
          "The name of the multipart sprite this part is in; all parts of the multipart sprite must have the same multipartName",
      }),
      orientation: Type.Enum(["vertical", "horizontal"]),
      end: Type.Enum(["top", "bottom", "left", "right"]),
    },
    {
      description: "This is the end part of a linear multipart sprite.",
    },
  ),
  Type.Object(
    {
      type: Type.Literal("linear-end"),
      multipartName: Type.String({
        description:
          "The name of the multipart sprite this part is in; all parts of the multipart sprite must have the same multipartName",
      }),
    },
    {
      description:
        "This is the a middle part of a linear horizontal multipart sprite.",
    },
  ),
  Type.Object({
    type: Type.Literal("linear-middle"),
    multipartName: MultipartName,
    rules: Type.Object({
      left: Type.Array(Type.String()),
      up: Type.Array(Type.String()),
      right: Type.Array(Type.String()),
      down: Type.Array(Type.String()),
    }),
  }),
]);

export type SpriteType = Type.Static<typeof SpriteType>;
export const SpriteType = Type.Enum([
  "ground",
  "wall",
  "roof",
  "door",
  "window",
  "fence",
  "bridge",
  "stairs",
  "barrier",
  "water-surface",
  "liquid",
  "tree",
  "plant",
  "root",
  "rock",
  "bed",
  "chair",
  "table",
  "storage",
  "plumbing",
  "lighting",
  "hearth",
  "item",
  "flag",
  "mechanism",
  "decoration",
  "ui",
  "miscellaneous",
]);

export type Annotation = Type.Static<typeof Annotation>;
export const Annotation = Type.Object({
  position: Type.Object({
    x: Type.Integer({ minimum: 0 }),
    y: Type.Integer({ minimum: 0 }),
  }),
  category: Type.String({
    description:
      "A category label that categorizes sprites in this spritesheet",
  }),
  label: Type.String({
    description: "A short label that is unique in this spritesheet",
  }),
  type: SpriteType,
  multipart: Type.Optional(Multipart),
});

export type Info = Type.Static<typeof Info>;
export const Info = Type.Object({
  margin: Type.Integer({ default: 0 }),
  size: Type.Integer(),
  labels: Type.Optional(Type.Array(Annotation)),
});

export type Spritesheet = {
  image: Uint8Array;
  info: Info;
};
