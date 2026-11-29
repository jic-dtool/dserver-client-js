import { defineConfig } from "tsdown";

// Library build: ES module and CommonJS, with type declarations, for
// browsers and Node.js. The Vue composables are a separate entry point
// ("dserver-client/vue"), so that the client itself does not need Vue.
export default defineConfig({
  entry: ["src/index.ts", "src/vue.ts"],
  format: ["esm", "cjs"],
  platform: "neutral",
  dts: true,
  // Fixed file names also for the chunk shared by both entry points.
  hash: false,
  // Overwrite dist/ in place instead of emptying it first: the webapp links
  // this package, and its dev server fails to resolve it (and keeps failing)
  // if a rebuild, e.g. npm's "prepare" on installing the webapp, happens to
  // run while dist/ is empty. The output file names are always the same
  // (hash: false); "npm publish" builds from an empty dist/ (prepublishOnly).
  clean: false,
});
