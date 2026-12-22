import { flagPath, googleLink, listedIcao, type Airport } from "../lib/airports.ts";
import { code39 } from "../lib/code39.ts";

interface BagTagProps {
	airport: Airport;
}

function BagTag({ airport }: BagTagProps) {
	const { name, state, country, iata, icao } = airport;
	const code = iata || icao;
	const barcode = code39(code);

	return (
		<section className="tag" aria-label="Selected airport">
			<p className={code.length > 3 ? "tagCode tagCodeLong" : "tagCode"}>{code}</p>
			<div className="tagPlace">
				<img src={flagPath(country)} alt="" width="48" height="32" />
				<div>
					<h2>{name}</h2>
					<p>
						{state}, {country}
					</p>
				</div>
			</div>
			<svg className="tagBarcode" viewBox={`0 0 ${barcode.width} 1`} preserveAspectRatio="none" aria-hidden="true">
				<path d={barcode.path} />
			</svg>
			<div className="tagFoot">
				<p>ICAO code: {listedIcao(icao) ?? "none listed"}</p>
				<a href={googleLink(airport)} target="_blank" rel="noreferrer">
					Search on Google
				</a>
			</div>
		</section>
	);
}

export default BagTag;
