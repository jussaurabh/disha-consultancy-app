import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (_failureCount, error) => (error as { status?: number })?.status !== 404,
      refetchOnWindowFocus: false,
    },
  },
});
