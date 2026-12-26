import { getProfileQuery } from "@board-game-library/data";
import { useQuery } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import { useEffect, useMemo } from "react";

import { queryClient } from "@/api/query-client";

// The last user on this device known to have a username
export const USER_WITH_USERNAME_KEY = "board-game-library_user_with_username";

/**
 * Whether the user has chosen a username. `hasUsername` is undefined until the API answers.
 *
 * Remembered on the device, since a username can't be changed or removed: a returning user's app
 * opens without waiting for the API, even offline.
 */
export function useHasUsername(userId: string | undefined) {
  const isKnown = useMemo(
    () => !!userId && SecureStore.getItem(USER_WITH_USERNAME_KEY) === userId,
    [userId],
  );

  const isAsking = !!userId && !isKnown;
  // The root layout uses this, outside the QueryClientProvider it renders
  const { data: profile, isError } = useQuery(
    { ...getProfileQuery(), enabled: isAsking },
    queryClient,
  );

  const hasProfile = isAsking && !!profile;
  useEffect(() => {
    if (userId && hasProfile) SecureStore.setItem(USER_WITH_USERNAME_KEY, userId);
  }, [userId, hasProfile]);

  if (isKnown) return { hasUsername: true, isError: false };
  return { hasUsername: isAsking && profile !== undefined ? !!profile : undefined, isError };
}
