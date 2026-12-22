import { useEffect, useState } from "react";

function TopButton() {
	const [scrolled, setScrolled] = useState(false);

	useEffect(() => {
		const update = () => setScrolled(window.scrollY > window.innerHeight);
		update();
		window.addEventListener("scroll", update, { passive: true });
		return () => window.removeEventListener("scroll", update);
	}, []);

	if (!scrolled) return null;

	return (
		<button type="button" className="topButton" onClick={() => window.scrollTo({ top: 0 })}>
			Back to top
		</button>
	);
}

export default TopButton;
