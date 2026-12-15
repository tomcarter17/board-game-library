import * as z from "zod";

export const MAX_PLAYERS = 100;

const playerCount = z
  .int({ error: "Enter a whole number" })
  .min(1, "Must be at least 1")
  .max(MAX_PLAYERS, `Must be at most ${MAX_PLAYERS}`);

const createGameFields = z.object({
  name: z.string().trim().min(1, "You must enter a name"),
  minimumPlayers: playerCount,
  maximumPlayers: playerCount,
});

const playerRange = createGameFields.pick({ minimumPlayers: true, maximumPlayers: true });

/** Request body for creating a game. Used by the API to validate and by the web form (via `@board-game-library/api/schemas`). */
export const createGameSchema = createGameFields
  .extend({
    // Set when the game was picked from the game catalog. Only settable on creation
    catalogId: z.string().min(1).max(64).optional(),
  })
  .refine((game) => game.maximumPlayers >= game.minimumPlayers, {
    message: "Can't be below the minimum",
    path: ["maximumPlayers"],
    // Check the range whenever both counts are valid, even if other fields (e.g. name) aren't
    when: ({ value }) => playerRange.safeParse(value).success,
  });

/**
 * Request body for updating a game: any subset of the create fields, but at least one.
 * The player range is checked by the API against the stored game, since only one side may be sent.
 */
export const updateGameSchema = createGameFields
  .partial()
  .refine((update) => Object.values(update).some((value) => value !== undefined), {
    message: "Provide at least one field to update",
  });

export type CreateGameRequest = z.infer<typeof createGameSchema>;
export type UpdateGameRequest = z.infer<typeof updateGameSchema>;
