import { createIqujiQueryClient } from "@iquji-community/web-query";
import { renderToString } from "react-dom/server";
import { App } from "./App";

const client = createIqujiQueryClient();
console.log(renderToString(<App client={client} />));
client.clear();
