import { isNotFoundError } from "@board-game-library/data";
import { notFound } from "@tanstack/react-router";

/**
 * For the loaders of pages with an ID in their URL: shows the not-found page, rather than the error
 * page, when the API has nothing with that ID.
 */
export async function orNotFound<T>(data: Promise<T>): Promise<T> {
  try {
    return await data;
  } catch (error) {
    if (isNotFoundError(error)) throw notFound();
    throw error;
  }
}
