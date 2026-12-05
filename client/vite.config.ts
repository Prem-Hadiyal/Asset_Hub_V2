import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,
    strictPort: true,
  },

  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: "mui-icons",
              test: /node_modules[\\/]@mui[\\/]icons-material[\\/]/,
              priority: 20,
            },
            {
              name: "mui-vendor",
              test: /node_modules[\\/](@mui[\\/](material|system|utils|lab)|@emotion[\\/](react|styled))[\\/]/,
              priority: 15,
            },
            {
              name: "router-vendor",
              test: /node_modules[\\/](react-router|react-router-dom)[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
