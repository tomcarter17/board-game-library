import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { type InferRequestType, type InferResponseType, parseResponse } from "hono/client";

import { getApiClient } from "./client";
import { QUERY_KEYS } from "./query-keys";

type GroupsEndpoint = ReturnType<typeof getApiClient>["groups"];

export type Group = InferResponseType<GroupsEndpoint[":groupId"]["$get"], 200>;
export type CreateGroupRequest = InferRequestType<GroupsEndpoint["$post"]>["json"];

const groups = () => getApiClient().groups;

// The groups the signed-in user belongs to, sorted by name
export async function getGroupList() {
  return await parseResponse(groups().$get());
}

export const getGroupListQuery = () =>
  queryOptions({
    queryKey: QUERY_KEYS.GROUPS,
    queryFn: getGroupList,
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
