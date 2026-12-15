import { zValidator } from "@hono/zod-validator";
import { type Context, Hono } from "hono";
import * as z from "zod";

import type { AuthVariables } from "../auth/middleware";
import { CatalogUnavailableError, type GameCatalog } from "./types";

// Search the catalog of published games and read one's details, to fill in the add-game form. Any
// signed-in user can call these. `catalog` is null when no catalog is configured
export function createCatalogRoutes(catalog: GameCatalog | null) {
  const unavailable = (c: Context) =>
    c.json({ error: "The game catalog is unavailable. Try again, or add the game by hand." }, 503);

  const withCatalog = async <T>(c: Context, call: (catalog: GameCatalog) => Promise<T>) => {
    if (!catalog) {
      return { ok: false as const, response: unavailable(c) };
    }

    try {
      return { ok: true as const, value: await call(catalog) };
    } catch (error) {
      if (error instanceof CatalogUnavailableError) {
        console.error(error);
        return { ok: false as const, response: unavailable(c) };
      }

      throw error;
    }
  };

  return new Hono<{ Variables: AuthVariables }>()
    .get(
      "/games",
      zValidator("query", z.object({ search: z.string().trim().min(2).max(100) })),
      async (c) => {
        const { search } = c.req.valid("query");
        const result = await withCatalog(c, (games) => games.searchGames(search));

        return result.ok ? c.json(result.value) : result.response;
      },
    )
    .get(
      "/games/:catalogId",
      zValidator("param", z.object({ catalogId: z.string().min(1).max(64) })),
      async (c) => {
        const { catalogId } = c.req.valid("param");
        const result = await withCatalog(c, (games) => games.getGame(catalogId));

        if (!result.ok) {
          return result.response;
        }

        return result.value ? c.json(result.value) : c.json({ error: "Not Found" }, 404);
      },
    );
}
