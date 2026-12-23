import { defineConfig } from "tsup";
import * as fs from "fs";
import * as path from "path";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  banner: {
    js: '"use client";',
  },
  outExtension({ format }) {
    return {
      js: format === "esm" ? ".js" : ".cjs",
    };
  },
  external: ["react", "react-dom", "next", "next/image"],
  onSuccess: async () => {
    const distStylesDir = path.resolve("dist/styles");
    fs.mkdirSync(distStylesDir, { recursive: true });

    const styleFiles = [
      "generated-tokens.css",
      "tailwind-theme.css",
      "mouse-fx.css",
      "theme-fx.css",
    ];
    for (const file of styleFiles) {
      fs.copyFileSync(
        path.resolve("src/styles", file),
        path.join(distStylesDir, file)
      );
    }

    fs.copyFileSync(
      path.resolve("tokens/tokens.json"),
      path.resolve("dist/tokens.json")
    );
  },
});
