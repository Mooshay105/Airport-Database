import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { flagPath, googleLink, listedIcao, type Airport } from "../lib/airports.ts";
import { matchedParts } from "../lib/search.ts";

interface AirportListProps {
	airports: Airport[];
	query: string;
	/** Called with the airport under the mouse or keyboard focus. */
	onPoint: (airport: Airport) => void;
}

/** Rows kept above and below the visible ones, so quick scrolling does not show gaps. */
const OVERSCAN = 8;

/** Rows rendered before the screen has been measured; matches the prerendered HTML. */
const INITIAL_ROWS = 24;

function AirportList({ airports, query, onPoint }: AirportListProps) {
	const listRef = useRef<HTMLOListElement>(null);
	const [range, setRange] = useState({ start: 0, end: INITIAL_ROWS });

	useEffect(() => {
		const measure = () => {
			const list = listRef.current;
			const row = list?.firstElementChild as HTMLElement | null;
			if (!list || !row) return;
			const rowHeight = row.offsetHeight;
			const firstVisible = Math.floor(Math.max(0, -list.getBoundingClientRect().top) / rowHeight);
			const visible = Math.ceil(window.innerHeight / rowHeight);
			const start = Math.max(0, Math.floor((firstVisible - OVERSCAN) / 4) * 4);
			const end = start + visible + OVERSCAN * 2 + 4;
			setRange((current) => (current.start === start && current.end === end ? current : { start, end }));
		};

		measure();
		window.addEventListener("scroll", measure, { passive: true });
		window.addEventListener("resize", measure);
		return () => {
			window.removeEventListener("scroll", measure);
			window.removeEventListener("resize", measure);
		};
	}, [airports]);

	const start = Math.min(range.start, Math.max(0, airports.length - 1));

	return (
		<ol ref={listRef} className="rows" style={{ "--count": airports.length, "--start": start } as CSSProperties}>
			{airports.slice(start, range.end).map((airport, i) => (
				<li key={airport.iata || airport.icao} aria-setsize={airports.length} aria-posinset={start + i + 1}>
					<a className="row" href={googleLink(airport)} target="_blank" rel="noreferrer" onMouseEnter={() => onPoint(airport)} onFocus={() => onPoint(airport)}>
						<span className="rowCode">
							<Highlight text={airport.iata || "None"} query={query} />
						</span>
						<span className="rowText">
							<span className="rowName">
								<Highlight text={airport.name} query={query} />
							</span>
							<span className="rowPlace">
								{airport.state}, {airport.country}
							</span>
						</span>
						<span className="rowIcao">{listedIcao(airport.icao)}</span>
						<img src={flagPath(airport.country)} alt="" width="36" height="24" decoding="async" />
					</a>
				</li>
			))}
		</ol>
	);
}

interface HighlightProps {
	text: string;
	query: string;
}

function Highlight({ text, query }: HighlightProps) {
	if (!query) return text;
	return matchedParts(text, query).map((part, i) => (part.matched ? <mark key={i}>{part.text}</mark> : part.text));
}

export default memo(AirportList);
