import type { Recipe } from "../toon/Toon";
export const CAST: Record<string, Recipe> = {
  // продавец-рассказчик: красная куртка-пуховик (цвет «китайских сладостей»)
  seller: { skin: "#f0cfae", hair: "crew", hairColor: "#2a2022", body: "#c8352e", outfit: "puffer", pants: "#2f3448", seed: 11 },
  taxi: { skin: "#e6b48e", hair: "side", hairColor: "#3a2c28", body: "#5a5f48", outfit: "jacket", hat: "flatcap", hatColor: "#4a4038", mustache: "#3a2c28", girth: 1.2, pants: "#34333c", seed: 23 },
  granny: { skin: "#f0c8a8", hair: "none", body: "#6a4a6e", outfit: "coat", hat: "scarf", hatColor: "#c84a3a", apron: "#e8e0cc", skirt: "#4a3a52", lashes: true, girth: 1.18, pants: "#3a3040", shoes: "#3a2a26", seed: 37 },
  kid: { skin: "#f3d2b2", hair: "none", body: "#3d7cc4", outfit: "puffer", hat: "beanie", hatColor: "#e8a43a", pom: "#f4efe4", backpack: "#e0503a", height: 0.84, pants: "#2c3650", seed: 41 },
  jock: { skin: "#dba27a", hair: "crew", hairColor: "#1e1a1c", body: "#3a3f8a", outfit: "tank", girth: 1.6, arm: 30, pants: "#3c4660", shoes: "#e8e8ee", seed: 53 },
};
