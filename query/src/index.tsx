import {
  QueryClient,
  type QueryClientConfig,
  QueryClientProvider,
} from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

function errorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== "object") {
    return undefined;
  }
  if ("status" in error && typeof error.status === "number") {
    return error.status;
  }
  if (
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "status" in error.response &&
    typeof error.response.status === "number"
  ) {
    return error.response.status;
  }
  return undefined;
}

export function isIqujiAuthorizationQueryError(error: unknown): boolean {
  const status = errorStatus(error);
  return status === 401 || status === 403;
}

export function shouldRetryIqujiQuery(
  failureCount: number,
  error: unknown,
): boolean {
  return !isIqujiAuthorizationQueryError(error) && failureCount < 2;
}

export const IQUJI_QUERY_CLIENT_DEFAULTS = {
  defaultOptions: {
    queries: {
      gcTime: 5 * 60_000,
      refetchOnReconnect: true,
      refetchOnWindowFocus: false,
      retry: shouldRetryIqujiQuery,
      staleTime: 30_000,
    },
    mutations: {
      retry: false,
    },
  },
} satisfies QueryClientConfig;

export function createIqujiQueryClient(
  config: QueryClientConfig = {},
): QueryClient {
  return new QueryClient({
    ...IQUJI_QUERY_CLIENT_DEFAULTS,
    ...config,
    defaultOptions: {
      ...IQUJI_QUERY_CLIENT_DEFAULTS.defaultOptions,
      ...config.defaultOptions,
      queries: {
        ...IQUJI_QUERY_CLIENT_DEFAULTS.defaultOptions?.queries,
        ...config.defaultOptions?.queries,
      },
      mutations: {
        ...IQUJI_QUERY_CLIENT_DEFAULTS.defaultOptions?.mutations,
        ...config.defaultOptions?.mutations,
      },
    },
  });
}

export type IqujiQueryProviderProps = {
  children: ReactNode;
  client?: QueryClient;
  clientConfig?: QueryClientConfig;
};

export function IqujiQueryProvider({
  children,
  client,
  clientConfig,
}: IqujiQueryProviderProps) {
  const [ownedClient] = useState(() => createIqujiQueryClient(clientConfig));
  return (
    <QueryClientProvider client={client ?? ownedClient}>
      {children}
    </QueryClientProvider>
  );
}
