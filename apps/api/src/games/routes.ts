import { zValidator } from "@hono/zod-validator";
import { type Context, Hono } from "hono";
import * as z from "zod";

import type { GameRepository } from "./repository";
import { createGameSchema, updateGameSchema } from "./schemas";
import { toGameResponse } from "./serializers";

// c.notFound() returns an untyped Response; a typed 404 lets RPC clients see this case
const notFound = (c: Context) => c.json({ error: "Not Found" }, 404);

// Rejects malformed IDs with a 400 instead of letting Postgres fail on the uuid cast
const gameIdParam = zValidator("param", z.object({ gameId: z.uuid() }));

export function createGameRoutes(gameRepository: GameRepository) {
  return new Hono()
    .get("/", async (c) => {
      const games = await gameRepository.getGameList();

      return c.json(games.map(toGameResponse));
    })
    .post("/", zValidator("json", createGameSchema), async (c) => {
      const game = await gameRepository.createGame(c.req.valid("json"));

      return c.json(toGameResponse(game), 201);
    })
    .get("/:gameId", gameIdParam, async (c) => {
      const game = await gameRepository.getGame(c.req.valid("param").gameId);

      if (!game) {
        return notFound(c);
      }

      return c.json(toGameResponse(game));
    })
    .patch("/:gameId", gameIdParam, zValidator("json", updateGameSchema), async (c) => {
      const { gameId } = c.req.valid("param");
      const update = c.req.valid("json");

      const existing = await gameRepository.getGame(gameId);

      if (!existing) {
        return notFound(c);
      }

      // The update may change only one side of the player range, so validate the merged result
      const merged = createGameSchema.safeParse({
        name: update.name ?? existing.name,
        minimumPlayers: update.minimumPlayers ?? existing.minimumPlayers,
        maximumPlayers: update.maximumPlayers ?? existing.maximumPlayers,
      });

      if (!merged.success) {
        return c.json({ success: false, error: merged.error }, 400);
      }

      const game = await gameRepository.updateGame(gameId, merged.data);

      if (!game) {
        return notFound(c);
      }

      return c.json(toGameResponse(game));
    })
    .delete("/:gameId", gameIdParam, async (c) => {
      const deleted = await gameRepository.deleteGame(c.req.valid("param").gameId);

      if (!deleted) {
        return notFound(c);
      }

      return c.json(deleted);
    });
}
