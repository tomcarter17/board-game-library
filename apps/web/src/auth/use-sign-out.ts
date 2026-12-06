import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { browserAuthToken, getAuthClient } from "./client";

// Signs out, drops the previous user's cached data, and returns to the sign-in page
export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return async () => {
    await getAuthClient().signOut();
    browserAuthToken.clear();
    queryClient.clear();
    await router.navigate({ to: "/auth/sign-in" });
  };
}
