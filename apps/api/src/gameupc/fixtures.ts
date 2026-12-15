// Real GameUPC responses from GET https://api.gameupc.com/test/upc/{barcode}, recorded in December
// 2026. Trimmed: each game also has image and page URLs, and a list of BGG versions (editions)

// Catan's box, as UPC-A: people have confirmed the game
export const verifiedResponse = {
  upc: "029877030712",
  name: "Catan",
  searched_for: "catan",
  bgg_info_status: "verified",
  bgg_info: [
    {
      id: 13,
      name: "Catan",
      published: "1995",
      update_url: "https://api.gameupc.com/test/upc/029877030712/bgg_id/13",
      version_status: "choose_from_versions",
      confidence: 93,
    },
  ],
  stage: "test",
  status: "ok",
};

// The same box as EAN-13 with a leading 0: only suggestions (15 in full, sorted by confidence)
export const suggestionsResponse = {
  upc: "0029877030712",
  name: "Catan",
  searched_for: "Catan",
  bgg_info_status: "choose_from_bgg_info_or_search",
  bgg_info: [
    {
      id: 13,
      name: "Catan",
      published: "1995",
      update_url: "https://api.gameupc.com/test/upc/0029877030712/bgg_id/13",
      version_status: "choose_from_versions",
      confidence: 95,
    },
    {
      id: 27710,
      name: "Catan Dice Game",
      published: "2007",
      update_url: "https://api.gameupc.com/test/upc/0029877030712/bgg_id/27710",
      version_status: "choose_from_versions",
      confidence: 8,
    },
    {
      id: 278,
      name: "Catan Card Game",
      published: "1996",
      update_url: "https://api.gameupc.com/test/upc/0029877030712/bgg_id/278",
      version_status: "choose_from_versions",
      confidence: 2,
    },
  ],
  stage: "test",
  date: "2026-12-15T20:53:18.496661",
  status: "ok",
};

// A barcode GameUPC knows nothing about. (This one has a wrong check digit, so the API rejects it
// before asking GameUPC, but GameUPC answers it the way it answers any unknown barcode)
export const unknownResponse = {
  upc: "3558380025169",
  name: "",
  searched_for: "",
  bgg_info_status: "choose_from_bgg_info_or_search",
  bgg_info: [],
  stage: "test",
  date: "2026-12-15T20:53:09.889871",
  new: true,
  status: "ok",
};
