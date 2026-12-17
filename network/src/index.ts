import {
  createIqujiHttpTransport,
  type IqujiHttpRequestOptions,
  type IqujiHttpTransportOptions,
} from "./http-transport.js";

export {
  createIqujiHttpTransport,
  type IqujiFetchImplementation,
  type IqujiHttpRequestOptions,
  IqujiHttpTimeoutError,
  type IqujiHttpTransportOptions,
} from "./http-transport.js";

export type IqujiJsonTransportOptions = IqujiHttpTransportOptions & {
  baseUrl: string;
  resolveHeaders?: () => HeadersInit | Promise<HeadersInit>;
  credentials?: RequestCredentials;
  cache?: RequestCache;
};

export type IqujiJsonRequest = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  timeoutMs?: number;
};

export class IqujiJsonTransportError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Request failed with status ${status}`);
    this.name = "IqujiJsonTransportError";
    this.status = status;
  }
}

export function createIqujiJsonTransport({
  baseUrl,
  fetchImplementation,
  timeoutMs,
  resolveHeaders,
  credentials,
  cache,
}: IqujiJsonTransportOptions) {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/u, "");
  if (!normalizedBaseUrl) throw new Error("A transport base URL is required");
  const transportOptions: IqujiHttpTransportOptions = {};
  if (fetchImplementation)
    transportOptions.fetchImplementation = fetchImplementation;
  if (timeoutMs !== undefined) transportOptions.timeoutMs = timeoutMs;
  const transport = createIqujiHttpTransport(transportOptions);

  return async function request<ResponseBody>(
    path: string,
    options: IqujiJsonRequest = {},
  ): Promise<ResponseBody> {
    const headers = new Headers(await resolveHeaders?.());
    new Headers(options.headers).forEach((value, key) => {
      headers.set(key, value);
    });
    const init: IqujiHttpRequestOptions = {
      method: options.method ?? "GET",
      headers,
    };
    if (credentials) init.credentials = credentials;
    if (cache) init.cache = cache;
    if (options.signal) init.signal = options.signal;
    if (options.timeoutMs !== undefined) init.timeoutMs = options.timeoutMs;
    if (options.body !== undefined) {
      headers.set("content-type", "application/json");
      init.body = JSON.stringify(options.body);
    }
    const response = await transport(
      `${normalizedBaseUrl}/${path.replace(/^\/+/, "")}`,
      init,
    );
    if (!response.ok) throw new IqujiJsonTransportError(response.status);
    return (await response.json()) as ResponseBody;
  };
}
