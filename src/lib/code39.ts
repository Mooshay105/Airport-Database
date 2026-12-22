/** Code 39 patterns: nine alternating bars and spaces per character, where 1 is wide. */
const PATTERNS: Record<string, string> = {
	"0": "000110100", "1": "100100001", "2": "001100001", "3": "101100000", "4": "000110001",
	"5": "100110000", "6": "001110000", "7": "000100101", "8": "100100100", "9": "001100100",
	A: "100001001", B: "001001001", C: "101001000", D: "000011001", E: "100011000",
	F: "001011000", G: "000001101", H: "100001100", I: "001001100", J: "000011100",
	K: "100000011", L: "001000011", M: "101000010", N: "000010011", O: "100010010",
	P: "001010010", Q: "000000111", R: "100000110", S: "001000110", T: "000010110",
	U: "110000001", V: "011000001", W: "111000000", X: "010010001", Y: "110010000",
	Z: "011010000", "*": "010010100",
};

/**
 * Encodes text as a scannable Code 39 barcode.
 * @param text Capital letters and digits.
 * @returns SVG path data for bars one unit tall, and the barcode's total width.
 */
export function code39(text: string): { path: string; width: number } {
	let path = "";
	let x = 0;

	for (const char of `*${text}*`) {
		[...PATTERNS[char]].forEach((wide, i) => {
			const width = wide === "1" ? 3 : 1;
			if (i % 2 === 0) path += `M${x} 0h${width}v1h-${width}z`;
			x += width;
		});
		x += 1;
	}

	return { path, width: x - 1 };
}
