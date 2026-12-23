import { createRoot } from "react-dom/client";
import "@/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@/ui/tokens.css";
import "@/ui/base.css";
import { App } from "@/App";
import { Parts } from "./Parts";
import { SAMPLE, SAMPLE_TERMS } from "./sample";

const root = document.getElementById("root");
if (!root) throw new Error("#root missing");
// With an address, the site with the sample content; with none, the parts.
createRoot(root).render(window.location.hash ? <App stages={SAMPLE} terms={SAMPLE_TERMS} /> : <Parts />);
