import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-theme-appearance/flat.css";
import "@iquji-community/web-component/core.css";
import "@iquji-community/web-component/patterns.css";
import "@iquji-community/web-component/window.css";
import "@iquji-community/web-component/workbench.css";
import "@iquji-community/web-component/data-table.css";
import "@iquji-community/web-component/log-viewer.css";
import "@iquji-community/web-editor/styles.css";
import "@iquji-community/web-terminal/styles.css";
import "./library.css";

import { hydrateRoot } from "react-dom/client";
import { App } from "./App";

hydrateRoot(document.getElementById("root")!, <App />, {
  onRecoverableError: (error) => console.error(error),
});
