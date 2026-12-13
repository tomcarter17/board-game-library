import type { GroupRow } from "../groups/types";

// Why an account wasn't deleted: the user owns groups that still have other members, and must hand
// each of them over first
export type DeleteAccountResult =
  | { status: "deleted" }
  | { status: "owns-groups-with-members"; groups: GroupRow[] };
