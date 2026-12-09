import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The React app talks to Express directly at VITE_API_URL (see .env),
// which is why the server's CORS settings allow http://localhost:5173.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
