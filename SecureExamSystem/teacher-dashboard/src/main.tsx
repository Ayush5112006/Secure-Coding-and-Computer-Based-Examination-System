import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "./styles/app.css";
const root = createRoot(document.getElementById("root")!);
if (import.meta.env.DEV)
  import("./Demo").then(({ Demo }) => root.render(<Demo />));
else
  root.render(
    <p>Demo unavailable outside development. Authentication is pending.</p>,
  );
