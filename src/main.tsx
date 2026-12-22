import { hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import { decodeAirports } from "./lib/airports.ts";
import "./assets/App.css";

const loadAirports = () => import("virtual:airports").then((module) => decodeAirports(module.default));

hydrateRoot(document.getElementById("root")!, <App firstAirports={__FIRST_AIRPORTS__} totalCount={__AIRPORT_COUNT__} loadAirports={loadAirports} />);
