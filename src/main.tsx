
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";

  import { enableConversions } from './app/conversions';
  enableConversions(import.meta.env.VITE_PLAUSIBLE_DOMAIN);

  createRoot(document.getElementById("root")!).render(<App />);
  