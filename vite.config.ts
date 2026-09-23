import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 750,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: "three",
              test: /node_modules[\\/]three[\\/](build|src)[\\/]/,
              priority: 20,
            },
            {
              name: "fiber",
              test: /node_modules[\\/]@react-three[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
