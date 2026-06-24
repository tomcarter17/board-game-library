import * as z from "zod";

export const createGameSchema = z.object({
  minimumPlayers: z.number().min(1),
  maximumPlayers: z.number().min(1),
  name: z.string(),
});
