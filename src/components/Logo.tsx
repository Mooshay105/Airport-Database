/** Plane seen from above, drawn as the bars of a barcode. */
const LOGO_PATH = "M28.5 9.5a3.5 5.5 0 0 1 7 0V60h-7zM38 21h4V40h-4zM22 21h4V40h-4zM38 47h4V55h-4zM22 47h4V55h-4zM45 26h2V42h-2zM17 26h2V42h-2zM45 51h2V57h-2zM17 51h2V57h-2zM50 29h4V44h-4zM10 29h4V44h-4zM57 34h2V46h-2zM5 34h2V46h-2z";

function Logo() {
	return (
		<svg className="logo" viewBox="4 4 56 56" aria-hidden="true">
			<path d={LOGO_PATH} fill="currentColor" />
		</svg>
	);
}

export default Logo;
