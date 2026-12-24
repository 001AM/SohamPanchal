import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource-variable/inter/opsz.css";
import "./styles.css";

// a tab left open across a deploy asks for chunks that no longer exist: load the new version
window.addEventListener("vite:preloadError", () => location.reload());

createRoot(document.getElementById("root")!).render(<App />);
