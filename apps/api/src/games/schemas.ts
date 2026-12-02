import * as z from "zod";

export const createGameSchema = z
  .object({
    minimumPlayers: z.int().min(1),
    maximumPlayers: z.int().min(1),
    name: z.string().trim().min(1),
  })
  .refine((game) => game.maximumPlayers >= game.minimumPlayers, {
    message: "maximumPlayers must be greater than or equal to minimumPlayers",
    path: ["maximumPlayers"],
  });
