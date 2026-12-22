import type { Plugin } from "vite";
import { renderToString } from "react-dom/server";
import App from "../src/App.tsx";
import airports from "../src/assets/airports.json" with { type: "json" };
import { encodeAirports } from "../src/lib/airports.ts";

/** Module id the browser imports to get the full, packed airport list. */
const VIRTUAL_ID = "virtual:airports";

/** Rollup-style internal id for the virtual module. */
const RESOLVED_ID = "\0" + VIRTUAL_ID;

/** Number of airports written into the HTML; enough to fill a tall screen. */
const FIRST_COUNT = 24;

/** The airports that are visible before any script runs. */
const firstAirports = airports.slice(0, FIRST_COUNT);

/** Constants the client needs to hydrate the same markup the build rendered. */
export const airportPageDefines = {
	__FIRST_AIRPORTS__: JSON.stringify(firstAirports),
	__AIRPORT_COUNT__: JSON.stringify(airports.length),
};

/** Packs the airport data and renders the first screen into index.html, with its CSS inlined. */
export function airportPage(): Plugin {
	return {
		name: "airport-page",
		resolveId(id) {
			return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
		},
		load(id) {
			return id === RESOLVED_ID ? `export default ${JSON.stringify(encodeAirports(airports))}` : undefined;
		},
		transformIndexHtml: {
			order: "post",
			handler(html, { bundle }) {
				const markup = renderToString(<App firstAirports={firstAirports} totalCount={airports.length} loadAirports={() => Promise.resolve([])} />);
				let page = html.replace("<!--app-->", () => markup);
				const preloads: string[] = [];

				for (const [fileName, output] of Object.entries(bundle ?? {})) {
					if (output.type === "asset" && fileName.endsWith(".css")) {
						page = page.replace(/\s*<link rel="stylesheet"[^>]*>/, "").replace("</head>", () => `<style>${output.source}</style></head>`);
						delete bundle![fileName];
					}
					if (fileName.endsWith(".woff2")) {
						preloads.push(`<link rel="preload" as="font" type="font/woff2" crossorigin href="/${fileName}">`);
					}
					if (output.type === "chunk" && output.moduleIds.includes(RESOLVED_ID)) {
						preloads.push(`<link rel="modulepreload" crossorigin href="/${fileName}">`);
					}
				}

				return page.replace("</title>", () => `</title>${preloads.join("")}`);
			},
		},
	};
}
