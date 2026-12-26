import { isSignedOutError } from "@board-game-library/data";
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { refreshSession } from "@/auth/client";

// The session ended somewhere else: the user signed out or deleted their account on another device,
// or it expired. Checking the session again finds that out, and the root layout then shows sign-in
function onError(error: Error) {
  if (isSignedOutError(error)) refreshSession();
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: {
      // React Query's default of three retries, except when signed out, which a retry can't fix
      retry: (failureCount, error) => !isSignedOutError(error) && failureCount < 3,
    },
  },
});
