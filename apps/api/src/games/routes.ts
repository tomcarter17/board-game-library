import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { db } from "../db/db";
import { GameRepository } from "./repository";
import { createGameSchema } from "./schemas";

const gameApp = new Hono();

const gameRepository = new GameRepository(db);

gameApp.get("/", async (c) => c.json(await gameRepository.getGameList()));

gameApp.post("/", zValidator("json", createGameSchema), async (c) => {
  const body = c.req.valid("json");

  return c.json(await gameRepository.createGame(body), 201);
});

gameApp.get("/:gameId", async (c) => {
  const { gameId } = c.req.param();

  const game = await gameRepository.getGame(gameId);

  if (!game) {
    return c.notFound();
  }

  return c.json(game);
});

gameApp.delete("/:gameId", async (c) => {
  const { gameId } = c.req.param();

  const response = await gameRepository.deleteGame(gameId);

  if (!response) {
    return c.notFound();
  }

  return c.json(response);
});

export default gameApp;
