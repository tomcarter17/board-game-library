import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DetailedError,
  type InferRequestType,
  type InferResponseType,
  parseResponse,
} from "hono/client";

import { getApiClient } from "./client";
import { QUERY_KEYS } from "./query-keys";

type GroupsEndpoint = ReturnType<typeof getApiClient>["groups"];
type GroupEndpoint = GroupsEndpoint[":groupId"];
type InvitesEndpoint = ReturnType<typeof getApiClient>["invites"];

// The group name form's rules, the same in both apps
export { GROUP_NAME_MAX_LENGTH, groupNameSchema } from "@board-game-library/api/group-schemas";

export type Group = InferResponseType<GroupEndpoint["$get"], 200>;
export type GroupMember = InferResponseType<GroupEndpoint["members"]["$get"], 200>[number];
export type GroupGame = InferResponseType<GroupEndpoint["games"]["$get"], 200>[number];
export type CreateGroupRequest = InferRequestType<GroupsEndpoint["$post"]>["json"];
export type RenameGroupRequest = InferRequestType<GroupEndpoint["$patch"]>["json"];
export type GroupInvite = InferResponseType<GroupEndpoint["invites"]["$get"], 200>[number];
export type InvitePreview = InferResponseType<InvitesEndpoint["preview"]["$post"], 200>;

const groups = () => getApiClient().groups;
const group = () => getApiClient().groups[":groupId"];
const invites = () => getApiClient().invites;

// The groups the signed-in user belongs to, sorted by name
export async function getGroupList() {
  return await parseResponse(groups().$get());
}

export const getGroupListQuery = () =>
  queryOptions({
    queryKey: QUERY_KEYS.GROUPS,
    queryFn: getGroupList,
  });

export async function getGroup(id: string) {
  return await parseResponse(group().$get({ param: { groupId: id } }));
}

export const getGroupDetailQuery = (id: string) =>
  queryOptions({
    queryKey: [...QUERY_KEYS.GROUP_DETAIL, id],
    queryFn: () => getGroup(id),
  });

// The owner first, then everyone else by username
export async function getGroupMembers(id: string) {
  return await parseResponse(group().members.$get({ param: { groupId: id } }));
}

export const getGroupMembersQuery = (id: string) =>
  queryOptions({
    queryKey: [...QUERY_KEYS.GROUP_MEMBERS, id],
    queryFn: () => getGroupMembers(id),
  });

// The group's library: games its members have shared with it, by name
export async function getGroupGames(id: string) {
  return await parseResponse(group().games.$get({ param: { groupId: id } }));
}

export const getGroupGamesQuery = (id: string) =>
  queryOptions({
    queryKey: [...QUERY_KEYS.GROUP_GAMES, id],
    queryFn: () => getGroupGames(id),
  });

export async function createGroup(input: CreateGroupRequest) {
  return await parseResponse(groups().$post({ json: input }));
}

export function useCreateGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createGroup,
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUPS }),
  });
}

// Only the group's owner can rename it
export async function renameGroup(groupId: string, input: RenameGroupRequest) {
  return await parseResponse(group().$patch({ param: { groupId }, json: input }));
}

export function useRenameGroup(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RenameGroupRequest) => renameGroup(groupId, input),
    onSuccess: (renamed) => {
      queryClient.setQueryData([...QUERY_KEYS.GROUP_DETAIL, groupId], renamed);
      // Neither is shown on the group's page. Dropped rather than invalidated, because the pages
      // that show them load them with staleTime "static", which would ignore invalidation
      queryClient.removeQueries({ queryKey: QUERY_KEYS.GROUPS });
      queryClient.removeQueries({ queryKey: QUERY_KEYS.GAME_SHARED_GROUPS });
    },
  });
}

// Makes another member the group's owner straight away. The signed-in user becomes an ordinary
// member, and their unused invite links stop working
export async function transferOwnership(groupId: string, newOwnerId: string) {
  return await parseResponse(
    group().owner.$put({ param: { groupId }, json: { userId: newOwnerId } }),
  );
}

export function useTransferOwnership(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newOwnerId: string) => transferOwnership(groupId, newOwnerId),
    onSettled: async (_data, error) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUPS }),
        queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.GROUP_DETAIL, groupId] }),
        queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.GROUP_MEMBERS, groupId] }),
      ]);

      // The old owner can't see invites any more. Drop them rather than refetch and get a 403.
      // Only once the group has refetched, so the page has stopped showing them
      if (!error) {
        queryClient.removeQueries({ queryKey: [...QUERY_KEYS.GROUP_INVITES, groupId] });
      }
    },
  });
}

// The signed-in user leaves the group, and their games are unshared from it. If they're its owner
// and last member, the group is deleted. An owner with other members must transfer ownership first
export async function leaveGroup(groupId: string) {
  await parseResponse(group().membership.$delete({ param: { groupId } }));
}

// Once the signed-in user can no longer see a group, runs onGone, which should navigate away from
// the group's page, then drops the group's data. Only after navigating: dropping it while the page
// still shows it would refetch it and get a 404
function useForgetGroup(groupId: string, onGone: () => Promise<void>) {
  const queryClient = useQueryClient();

  return async () => {
    // Neither is shown on the group's page. Dropped rather than invalidated, because the pages
    // that show them load them with staleTime "static", which would ignore invalidation
    queryClient.removeQueries({ queryKey: QUERY_KEYS.GROUPS });
    queryClient.removeQueries({ queryKey: QUERY_KEYS.GAME_SHARED_GROUPS });
    await onGone();
    for (const key of [
      QUERY_KEYS.GROUP_DETAIL,
      QUERY_KEYS.GROUP_MEMBERS,
      QUERY_KEYS.GROUP_GAMES,
      QUERY_KEYS.GROUP_INVITES,
    ]) {
      queryClient.removeQueries({ queryKey: [...key, groupId] });
    }
  };
}

// onLeft should navigate away from the group's page
export function useLeaveGroup(groupId: string, onLeft: () => Promise<void>) {
  const forgetGroup = useForgetGroup(groupId, onLeft);

  return useMutation({
    mutationFn: async () => {
      await leaveGroup(groupId);
      await forgetGroup();
    },
  });
}

// Deletes the group for every member. Only its owner can do this. Members' games stay in their
// own libraries
export async function deleteGroup(groupId: string) {
  await parseResponse(group().$delete({ param: { groupId } }));
}

// onDeleted should navigate away from the group's page
export function useDeleteGroup(groupId: string, onDeleted: () => Promise<void>) {
  const forgetGroup = useForgetGroup(groupId, onDeleted);

  return useMutation({
    mutationFn: async () => {
      await deleteGroup(groupId);
      await forgetGroup();
    },
  });
}

// Pending invites to a group, newest first. Only its owner can see them
export async function getGroupInvites(groupId: string) {
  return await parseResponse(group().invites.$get({ param: { groupId } }));
}

export const getGroupInvitesQuery = (groupId: string) =>
  queryOptions({
    queryKey: [...QUERY_KEYS.GROUP_INVITES, groupId],
    queryFn: () => getGroupInvites(groupId),
  });

// The link someone follows to join, on the web app at webOrigin (e.g. https://games.example.com).
// The token is only returned once, when the invite is created
export function getInviteUrl(token: string, webOrigin: string) {
  return new URL(`/join/${token}`, webOrigin).href;
}

export async function createInvite(groupId: string) {
  return await parseResponse(group().invites.$post({ param: { groupId } }));
}

export function useCreateInvite(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => createInvite(groupId),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.GROUP_INVITES, groupId] }),
  });
}

export async function revokeInvite(groupId: string, inviteId: string) {
  await parseResponse(group().invites[":inviteId"].$delete({ param: { groupId, inviteId } }));
}

export function useRevokeInvite(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (inviteId: string) => revokeInvite(groupId, inviteId),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.GROUP_INVITES, groupId] }),
  });
}

const isInvalidInvite = (error: unknown) =>
  error instanceof DetailedError && error.statusCode === 404;

// The group an invite is for, or null if the invite can't be used (unknown, used or revoked: the
// API doesn't say which)
export async function getInvitePreview(token: string): Promise<InvitePreview | null> {
  try {
    return await parseResponse(invites().preview.$post({ json: { token } }));
  } catch (error) {
    if (isInvalidInvite(error)) return null;
    throw error;
  }
}

export const getInvitePreviewQuery = (token: string) =>
  queryOptions({
    queryKey: [...QUERY_KEYS.INVITE_PREVIEW, token],
    queryFn: () => getInvitePreview(token),
  });

export class InvalidInviteError extends Error {
  constructor() {
    super("This invite link is invalid or has already been used");
  }
}

export async function acceptInvite(token: string) {
  try {
    return await parseResponse(invites().accept.$post({ json: { token } }));
  } catch (error) {
    // Someone else used it, or it was revoked, after the preview loaded
    if (isInvalidInvite(error)) throw new InvalidInviteError();
    throw error;
  }
}

export function useAcceptInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: acceptInvite,
    // Not the invite preview: refetching it would show the join page's "link doesn't work" while
    // navigating away. It's refetched whenever the page is next opened
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUPS }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUP_DETAIL }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUP_MEMBERS }),
      ]),
  });
}
