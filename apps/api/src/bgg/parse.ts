import { XMLParser } from "fast-xml-parser";

// Shapes of BGG XML API2 responses (https://boardgamegeek.com/wiki/page/BGG_XML_API2).
// Written from the documented format; check them against real responses once we have a token

export interface BggSearchResult {
  bggId: number;
  name: string;
  yearPublished: number | null;
}

export interface BggGame {
  bggId: number;
  name: string;
  yearPublished: number | null;
  // null when BGG doesn't know (it reports 0)
  minimumPlayers: number | null;
  maximumPlayers: number | null;
  playingTimeMinutes: number | null;
  minimumAge: number | null;
  imageUrl: string | null;
  thumbnailUrl: string | null;
}

export class BggResponseError extends Error {
  override name = "BggResponseError";
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  // Names often contain entities such as &amp; and &#039;
  htmlEntities: true,
  // Elements that can repeat are always arrays, even when there's only one
  isArray: (name) => name === "item" || name === "name",
  parseAttributeValue: false,
  parseTagValue: false,
  trimValues: true,
});

interface XmlValue {
  value?: string;
}

interface XmlItem {
  id?: string;
  type?: string;
  name?: (XmlValue & { type?: string })[];
  yearpublished?: XmlValue;
  minplayers?: XmlValue;
  maxplayers?: XmlValue;
  playingtime?: XmlValue;
  minage?: XmlValue;
  image?: string;
  thumbnail?: string;
}

interface XmlDocument {
  items?: { item?: XmlItem[] };
  error?: { message?: string };
  errors?: { error?: { message?: string } | { message?: string }[] };
}

function parseDocument(xml: string): XmlItem[] {
  const document = parser.parse(xml) as XmlDocument;

  // BGG reports some problems (e.g. a bad parameter) as an error document with a 200 status
  const error = document.error ?? [document.errors?.error].flat()[0];
  if (error) {
    throw new BggResponseError(error.message ?? "BGG returned an error");
  }

  if (!document.items) {
    throw new BggResponseError("Unexpected BGG response");
  }

  return document.items.item ?? [];
}

// BGG uses 0 (or leaves the value out) for "unknown"
function positiveInt(value: XmlValue | undefined): number | null {
  const number = Number(value?.value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

function primaryName(item: XmlItem): string | null {
  const names = item.name ?? [];
  // Search results only include the name that matched, which may be an alternate one
  return (names.find((name) => name.type === "primary") ?? names[0])?.value ?? null;
}

function toBase(item: XmlItem) {
  const bggId = positiveInt({ value: item.id });
  const name = primaryName(item);

  return bggId && name ? { bggId, name, yearPublished: positiveInt(item.yearpublished) } : null;
}

export function parseSearchResults(xml: string): BggSearchResult[] {
  return parseDocument(xml).flatMap((item) => toBase(item) ?? []);
}

export function parseGames(xml: string): BggGame[] {
  return parseDocument(xml).flatMap((item) => {
    const base = toBase(item);

    if (!base) {
      return [];
    }

    return {
      ...base,
      minimumPlayers: positiveInt(item.minplayers),
      maximumPlayers: positiveInt(item.maxplayers),
      playingTimeMinutes: positiveInt(item.playingtime),
      minimumAge: positiveInt(item.minage),
      imageUrl: item.image || null,
      thumbnailUrl: item.thumbnail || null,
    };
  });
}
