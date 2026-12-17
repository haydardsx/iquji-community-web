import { expect, test } from "bun:test";
import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { createIqujiQueryClient, IqujiQueryProvider } from "./index.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function Client({ report }: { report: (client: QueryClient) => void }) {
  report(useQueryClient());
  return null;
}

test("替换外部客户端后立即更新，切回自建客户端保留同一实例", async () => {
  const host = document.createElement("div");
  const root = createRoot(host);
  const first = createIqujiQueryClient();
  const second = createIqujiQueryClient();
  let current: QueryClient | undefined;
  const render = async (client?: QueryClient) => {
    await act(async () => {
      root.render(
        <IqujiQueryProvider {...(client ? { client } : {})}>
          <Client
            report={(value) => {
              current = value;
            }}
          />
        </IqujiQueryProvider>,
      );
    });
    return current;
  };
  try {
    expect(await render(first)).toBe(first);
    expect(await render(second)).toBe(second);
    const owned = await render();
    expect(owned).not.toBe(first);
    expect(owned).not.toBe(second);
    expect(await render(first)).toBe(first);
    expect(await render()).toBe(owned);
  } finally {
    await act(async () => root.unmount());
  }
});

test("服务端每个请求拥有独立的默认客户端", () => {
  const clients = new Set<QueryClient>();
  const request = () =>
    renderToString(
      <IqujiQueryProvider>
        <Client report={(value) => clients.add(value)} />
      </IqujiQueryProvider>,
    );
  request();
  request();
  expect(clients.size).toBe(2);
});
