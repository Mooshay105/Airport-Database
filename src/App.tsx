import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AirportList from "./components/AirportList.tsx";
import BagTag from "./components/BagTag.tsx";
import Logo from "./components/Logo.tsx";
import TopButton from "./components/TopButton.tsx";
import type { Airport } from "./lib/airports.ts";
import { indexAirports, searchAirports } from "./lib/search.ts";

interface AppProps {
	/** Airports shown until the full list arrives. */
	firstAirports: Airport[];
	/** Number of airports in the full list. */
	totalCount: number;
	/** Fetches the full list. */
	loadAirports: () => Promise<Airport[]>;
}

function App({ firstAirports, totalCount, loadAirports }: AppProps) {
	const [airports, setAirports] = useState(firstAirports);
	const [loadState, setLoadState] = useState<"loading" | "ready" | "failed">("loading");
	const [query, setQuery] = useState("");
	const [pointedAt, setPointedAt] = useState<Airport | null>(null);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (inputRef.current?.value) setQuery(inputRef.current.value);
		loadAirports().then(
			(all) => {
				setAirports(all);
				setLoadState("ready");
			},
			() => setLoadState("failed"),
		);
	}, [loadAirports]);

	const searching = query.trim() !== "";
	const index = useMemo(() => (searching ? indexAirports(airports) : null), [airports, searching]);
	const results = useMemo(() => (index ? searchAirports(index, query) : airports), [airports, index, query]);
	const tagged = pointedAt ?? results[0];

	const search = useCallback((value: string) => {
		setQuery(value);
		setPointedAt(null);
		if (window.scrollY > 0) window.scrollTo({ top: 0 });
	}, []);

	const clear = () => {
		search("");
		inputRef.current?.focus();
	};

	const download = () => {
		const url = URL.createObjectURL(new Blob([JSON.stringify(airports, null, "\t")], { type: "application/json" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = "airports.json";
		link.click();
		URL.revokeObjectURL(url);
	};

	let status = `${totalCount.toLocaleString("en")} airports`;
	if (searching && loadState === "loading") status = "Loading the full list";
	else if (searching) status = `${results.length.toLocaleString("en")} ${results.length === 1 ? "match" : "matches"}`;
	if (loadState === "failed") status = "The full list didn't load. Check your connection and reload the page.";

	return (
		<div className="app">
			<header className="desk">
				<h1 className="title">
					<Logo />
					Airport Database
				</h1>
				<div className="search" role="search">
					<input ref={inputRef} value={query} onChange={(event) => search(event.target.value)} type="text" className="searchInput" placeholder="Code, name or place" aria-label="Search airports by code, name or place" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
					{query && (
						<button type="button" className="clearButton" onClick={clear}>
							Clear
						</button>
					)}
				</div>
				<div className="deskNotes">
					<p role="status">{status}</p>
					<button type="button" className="downloadButton" onClick={download} disabled={loadState !== "ready"}>
						Download as JSON
					</button>
				</div>
				{tagged && <BagTag airport={tagged} />}
			</header>
			<main className="strip">
				{results.length > 0 || loadState === "loading" ? (
					<AirportList airports={results} query={query} onPoint={setPointedAt} />
				) : (
					<div className="empty">
						<h2>No airport matches “{query}”</h2>
						<p>Try a three-letter code like SYD, or a city or country.</p>
						<button type="button" onClick={clear}>
							Clear search
						</button>
					</div>
				)}
			</main>
			<TopButton />
		</div>
	);
}

export default App;
