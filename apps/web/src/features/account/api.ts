import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { DetailedError, type InferResponseType, parseResponse } from "hono/client";

import { getApiClient } from "@/api/client";
import { QUERY_KEYS } from "@/api/query-keys";

type ProfileEndpoint = ReturnType<typeof getApiClient>["profile"];

export type Profile = InferResponseType<ProfileEndpoint["$get"], 200>;

const profile = () => getApiClient().profile;

const hasStatus = (error: unknown, status: number) =>
  error instanceof DetailedError && error.statusCode === status;

// The signed-in user's profile, or null if they haven't chosen a username yet (the API's 404)
export async function getProfile(): Promise<Profile | null> {
  try {
    return await parseResponse(profile().$get());
  } catch (error) {
    if (hasStatus(error, 404)) return null;
    throw error;
  }
}

export const getProfileQuery = () =>
  queryOptions({
    queryKey: QUERY_KEYS.PROFILE,
    queryFn: getProfile,
    // A username can't change, so once loaded there's nothing to refetch
    staleTime: Infinity,
  });

export async function isUsernameAvailable(username: string) {
  const { available } = await parseResponse(
    profile()["username-availability"].$get({ query: { username } }),
  );
  return available;
}

export class UsernameTakenError extends Error {
  constructor() {
    super("That username is taken");
  }
}

export async function createProfile(username: string) {
  try {
    return await parseResponse(profile().$post({ json: { username } }));
  } catch (error) {
    // The other 409 (a username already chosen) can only happen from a stale tab; the caller
    // refetches the profile and moves on
    const data = error instanceof DetailedError ? error.detail?.data : undefined;
    if (hasStatus(error, 409) && data?.error === "Username taken") throw new UsernameTakenError();
    throw error;
  }
}

export function useCreateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProfile,
    // Store the new profile, so the _authed layout's check passes without another request
    onSuccess: (created) => queryClient.setQueryData(QUERY_KEYS.PROFILE, created),
    onError: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE }),
  });
}
