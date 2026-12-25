import { defineConfig } from "vite";

export default defineConfig({
    base: "/currency_converter/",
    server: {
        port: 5173,
        open: true
    },
    build: {
        outDir: "dist",
        emptyOutDir: true,
        sourcemap: false
    }
})