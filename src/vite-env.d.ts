/// <reference types="vite/client" />

/** Airports already present in the prerendered HTML. */
declare const __FIRST_AIRPORTS__: import("./lib/airports.ts").Airport[];

/** Total number of airports in the database. */
declare const __AIRPORT_COUNT__: number;

declare module "virtual:airports" {
	/** The full airport list, packed by `encodeAirports`. */
	const packed: string;
	export default packed;
}
