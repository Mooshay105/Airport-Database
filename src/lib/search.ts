import { listedIcao, type Airport } from "./airports.ts";

/** An airport with its text prepared for matching. */
export interface IndexedAirport {
	airport: Airport;
	iata: string;
	icao: string;
	name: string;
	/** Every searchable word, each preceded by a space. */
	words: string;
}

/** Letters that Unicode does not split into a base letter and an accent. */
const PLAIN_LETTERS: Record<string, string> = { ł: "l", Ł: "l", ø: "o", Ø: "o", đ: "d", Đ: "d", ı: "i" };

/**
 * Lowercases text, removes accents and turns punctuation into spaces, one output character per input character.
 * @param text Any text.
 * @returns Text of the same length.
 */
export function fold(text: string): string {
	return text.replace(/[^\x00-\x7f]/g, (char) => PLAIN_LETTERS[char] ?? char.normalize("NFD")[0]).toLowerCase().replace(/[\x00-\x2f\x3a-\x60\x7b-\x7f]/g, " ");
}

/**
 * Prepares airports for `searchAirports`.
 * @param airports The airports to index.
 * @returns One entry per airport, in the same order.
 */
export function indexAirports(airports: Airport[]): IndexedAirport[] {
	return airports.map((airport) => {
		const name = fold(airport.name);
		const iata = airport.iata.toLowerCase();
		const icao = (listedIcao(airport.icao) ?? "").toLowerCase();
		return { airport, iata, icao, name, words: ` ${name} ${fold(airport.state)} ${fold(airport.country)} ${iata} ${icao}` };
	});
}

/**
 * Splits a query into folded words.
 * @param query What the person typed.
 * @returns The words, without empties.
 */
export function queryTerms(query: string): string[] {
	return fold(query).split(" ").filter(Boolean);
}

/**
 * Finds airports where every query word starts a word of the code, name, state or country.
 * @param index Entries from `indexAirports`.
 * @param query What the person typed.
 * @returns Matches with the best first: exact code, code prefix, name prefix, then the rest.
 */
export function searchAirports(index: IndexedAirport[], query: string): Airport[] {
	const terms = queryTerms(query);
	if (terms.length === 0) return index.map((entry) => entry.airport);

	const whole = terms.join(" ");
	const needles = terms.map((term) => ` ${term}`);
	const ranks: Airport[][] = [[], [], [], [], []];

	for (const entry of index) {
		if (!needles.every((needle) => entry.words.includes(needle))) continue;
		const rank = entry.iata === whole || entry.icao === whole ? 0 : entry.iata.startsWith(whole) ? 1 : entry.name.startsWith(whole) ? 2 : needles.every((needle) => ` ${entry.name}`.includes(needle)) ? 3 : 4;
		ranks[rank].push(entry.airport);
	}

	return ranks.flat();
}

/**
 * Splits text into parts that do and do not match the query, for highlighting.
 * @param text The text shown to the person.
 * @param query What the person typed.
 * @returns The parts in order; joined together they equal `text`.
 */
export function matchedParts(text: string, query: string): { text: string; matched: boolean }[] {
	const folded = ` ${fold(text)}`;
	const matched = new Array<boolean>(text.length).fill(false);

	for (const term of queryTerms(query)) {
		const at = folded.indexOf(` ${term}`);
		if (at !== -1) matched.fill(true, at, at + term.length);
	}

	const parts: { text: string; matched: boolean }[] = [];
	for (let i = 0; i < text.length; i++) {
		const last = parts.at(-1);
		if (last && last.matched === matched[i]) last.text += text[i];
		else parts.push({ text: text[i], matched: matched[i] });
	}
	return parts;
}
