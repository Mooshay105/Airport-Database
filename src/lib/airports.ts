/** One airport, with the same fields as `airports.json`. */
export interface Airport {
	name: string;
	state: string;
	country: string;
	/** Three-letter IATA code; empty when the source data has none. */
	iata: string;
	/** Four-letter ICAO code; may be empty or a placeholder. */
	icao: string;
}

/**
 * Packs airports into a compact string, writing country and state only when they change.
 * @param airports The airports, in display order.
 * @returns Text that `decodeAirports` turns back into the same list.
 */
export function encodeAirports(airports: Airport[]): string {
	const lines: string[] = [];
	let country = "";
	let state = "";

	for (const airport of airports) {
		if (airport.country !== country) {
			country = airport.country;
			lines.push(`=${country}`);
		}
		if (airport.state !== state) {
			state = airport.state;
			lines.push(`-${state}`);
		}
		lines.push(`${airport.iata}\t${airport.icao}\t${airport.name}`);
	}

	return lines.join("\n");
}

/**
 * Unpacks a string made by `encodeAirports`.
 * @param packed The packed text.
 * @returns The airports in their original order.
 */
export function decodeAirports(packed: string): Airport[] {
	const airports: Airport[] = [];
	let country = "";
	let state = "";

	for (const line of packed.split("\n")) {
		const fields = line.split("\t");
		if (fields.length === 3) {
			airports.push({ name: fields[2], state, country, iata: fields[0], icao: fields[1] });
		} else if (line[0] === "=") {
			country = line.slice(1);
		} else {
			state = line.slice(1);
		}
	}

	return airports;
}

/**
 * Gives an ICAO code fit for display.
 * @param icao The raw value, which may be a placeholder.
 * @returns The code, or null when none is listed.
 */
export function listedIcao(icao: string): string | null {
	return /^[A-Z0-9]{4}$/.test(icao) ? icao : null;
}

/**
 * Builds the file path of a country's flag.
 * @param country Country name as written in the data.
 * @returns Site-relative image path.
 */
export function flagPath(country: string): string {
	return `/flags/${flagSlug(country)}.webp`;
}

/**
 * Turns a country name into its flag's file name, without extension.
 * @param country Country name as written in the data.
 * @returns Lowercase ASCII words joined with hyphens.
 */
export function flagSlug(country: string): string {
	return country
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
}

/**
 * Builds a Google search link for an airport.
 * @param airport The airport to look up.
 * @returns Absolute URL.
 */
export function googleLink({ name, state, country }: Airport): string {
	return `https://www.google.com/search?q=${encodeURIComponent(`${name}, ${state}, ${country}`)}`;
}
