import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { DetailedError, type InferResponseType, parseResponse } from "hono/client";

import { getApiClient } from "@/api/client";
import { QUERY_KEYS } from "@/api/query-keys";
import { getAuthClient } from "@/auth/client";

type ProfileEndpoint = ReturnType<typeof getApiClient>["profile"];
type AccountEndpoint = ReturnType<typeof getApiClient>["account"];

export type Profile = InferResponseType<ProfileEndpoint["$get"], 200>;

const profile = () => getApiClient().profile;
const account = () => getApiClient().account;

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

// A group the user must hand over before they can delete their account
export type GroupToHandOver = InferResponseType<AccountEndpoint["$delete"], 409>["groups"][number];

// Permanently deletes the signed-in user's account. Resolves to the groups they must hand over first
// if they own any that have other members, in which case nothing was deleted; otherwise to an empty
// list
export async function deleteAccount(): Promise<GroupToHandOver[]> {
  const response = await account().$delete();

  if (response.status === 409) {
    return (await response.json()).groups;
  }
  await parseResponse(response);
  return [];
}

// Deletes the account, then signs out to clear the session cookie (the session itself is already
// gone), drops every cached query and goes to the sign-in page. Resolves to the groups to hand over
// if the account couldn't be deleted yet
export function useDeleteAccount() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      const groupsToHandOver = await deleteAccount();

      if (groupsToHandOver.length === 0) {
        await getAuthClient().signOut();
        queryClient.clear();
        await router.navigate({
          to: "/auth/sign-in",
          search: { accountDeleted: true },
          replace: true,
        });
      }

      return groupsToHandOver;
    },
  });
}
