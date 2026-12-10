import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { type InferRequestType, type InferResponseType, parseResponse } from "hono/client";

import { getApiClient } from "./client";
import { QUERY_KEYS } from "./query-keys";

type GroupsEndpoint = ReturnType<typeof getApiClient>["groups"];
type GroupEndpoint = GroupsEndpoint[":groupId"];

export type Group = InferResponseType<GroupEndpoint["$get"], 200>;
export type GroupMember = InferResponseType<GroupEndpoint["members"]["$get"], 200>[number];
export type CreateGroupRequest = InferRequestType<GroupsEndpoint["$post"]>["json"];

const groups = () => getApiClient().groups;
const group = () => getApiClient().groups[":groupId"];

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
