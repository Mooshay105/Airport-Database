import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { airportPage, airportPageDefines } from "./build/airportPage.tsx";

export default defineConfig({
	plugins: [react(), airportPage()],
	define: airportPageDefines,
	build: { modulePreload: { polyfill: false } },
});
