import airports from "../src/assets/airports.json" with { type: "json" };
import flagUrls from "../src/assets/imgURLs.json" with { type: "json" };
import { flagPath } from "../src/lib/airports.ts";

/** Wait between downloads, in milliseconds; Wikimedia throttles faster clients. */
const PAUSE = 1000;

/** How many times one flag is tried before giving up. */
const ATTEMPTS = 6;

const urls: Record<string, string> = flagUrls;
const missing: string[] = [];

for (const country of new Set(airports.map((airport) => airport.country))) {
	const file = Bun.file(`${import.meta.dir}/../public${flagPath(country)}`);
	if (await file.exists()) continue;

	const [, base, folder, name] = urls[country]?.match(/^(.+\/)(\w\/\w\w)\/([^/]+)$/) ?? [];
	let saved = false;

	for (let attempt = 1; name && !saved && attempt <= ATTEMPTS; attempt++) {
		const response = await fetch(`${base}thumb/${folder}/${name}/120px-${name}.png`, { headers: { "user-agent": "flag-thumbnail-fetch/1.0" } });
		if (response.ok) {
			await Bun.write(file, await new Bun.Image(await response.arrayBuffer()).webp({ quality: 80 }).bytes());
			saved = true;
		} else if (response.status !== 429) {
			console.error(`${country}: HTTP ${response.status}`);
			break;
		}
		await Bun.sleep(saved ? PAUSE : PAUSE * 5 * attempt);
	}

	if (!saved) missing.push(country);
}

console.log(missing.length ? `Missing flags: ${missing.join(", ")}` : "Every country has a flag.");
process.exitCode = missing.length ? 1 : 0;
