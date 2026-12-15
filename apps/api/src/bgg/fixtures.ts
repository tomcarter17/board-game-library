// Excerpts of real BGG XML API2 responses, recorded in December 2026 and trimmed to a few items. The
// layout and entities are as BGG sends them

// GET /search?query=catan&type=boardgame (138 items). Results come in alphabetical order, include
// expansions, and carry only the name that matched, which may be an alternate one
export const searchXml = `<?xml version="1.0" encoding="utf-8"?><items total="6" termsofuse="https://boardgamegeek.com/xmlapi/termsofuse">			<item type="boardgame" id="134277">
			<name type="alternate" value="The 7 Wonders of Catan (fan expansion for Catan)"/>
							<yearpublished value="2012" />
					</item>
			<item type="boardgame" id="5824">
			<name type="alternate" value="Barna fra Catan"/>
							<yearpublished value="2003" />
					</item>
			<item type="boardgame" id="13">
			<name type="primary" value="Catan"/>
							<yearpublished value="1995" />
					</item>
			<item type="boardgame" id="17419">
			<name type="primary" value="Catan 3D Collector&#039;s Edition"/>
							<yearpublished value="2005" />
					</item>
			<item type="boardgame" id="278">
			<name type="primary" value="Catan Card Game"/>
							<yearpublished value="1996" />
					</item>
			<item type="boardgame" id="21817">
			<name type="primary" value="Catan Card Game: Artisans &amp; Benefactors"/>
							<yearpublished value="2006" />
					</item>
		</items>`;

// GET /search?query=catan&type=boardgameexpansion (141 items), trimmed to the expansions above
export const expansionSearchXml = `<?xml version="1.0" encoding="utf-8"?><items total="2" termsofuse="https://boardgamegeek.com/xmlapi/termsofuse">			<item type="boardgameexpansion" id="134277">
			<name type="alternate" value="The 7 Wonders of Catan (fan expansion for Catan)"/>
							<yearpublished value="2012" />
					</item>
			<item type="boardgameexpansion" id="21817">
			<name type="primary" value="Catan Card Game: Artisans &amp; Benefactors"/>
							<yearpublished value="2006" />
					</item>
		</items>`;

export const emptySearchXml = `<?xml version="1.0" encoding="utf-8"?><items total="0" termsofuse="https://boardgamegeek.com/xmlapi/termsofuse">		</items>`;

// GET /thing?id=13&type=boardgame, trimmed: BGG also sends ~70 names, ~320 links and player-count
// polls. The second item isn't from BGG: it shows how BGG reports unknown values (0) and an item
// with nothing filled in
export const thingXml = `<?xml version="1.0" encoding="utf-8"?><items termsofuse="https://boardgamegeek.com/xmlapi/termsofuse"><item type="boardgame" id="13">
         <thumbnail>https://cf.geekdo-images.com/0XODRpReiZBFUffEcqT5-Q__small/img/SNVfF23OQafv3u8xdFolJnMkBoM=/fit-in/200x150/filters:strip_icc()/pic9156909.png</thumbnail>
      <image>https://cf.geekdo-images.com/0XODRpReiZBFUffEcqT5-Q__original/img/oRc0AomWA9ZtFqQDZiZbIyKE1j0=/0x0/filters:format(png)/pic9156909.png</image>

				<name type="primary" sortindex="1" value="Catan" />


				<name type="alternate" sortindex="1" value="Catan: Das Spiel" />

				<name type="alternate" sortindex="3" value="I Coloni di Catan" />

						               													<description>In CATAN (formerly The Settlers of Catan), players try to be the dominant force on the island of Catan by building settlements, cities and roads.</description>
			<yearpublished value="1995" />
			<minplayers value="3" />
			<maxplayers value="4" />
			<poll-summary name="suggested_numplayers"  title="User Suggested Number of Players">
				<result name="bestwith" value="Best with 4 players" />
			</poll-summary>
			<playingtime value="120" />
			<minplaytime value="60" />
			<maxplaytime value="120" />
			<minage value="10" />
			<link type="boardgamecategory" id="1021" value="Economic" />
			<link type="boardgamecategory" id="1026" value="Negotiation" />
		</item>
		<item type="boardgame" id="12345">
			<name type="primary" sortindex="1" value="Rock &#039;n&#039; Roll Prototype" />
			<yearpublished value="0" />
			<minplayers value="0" />
			<maxplayers value="0" />
			<playingtime value="0" />
			<minage value="0" />
		</item>
	</items>`;

// Not recorded: BGG's documented error document, which it can send with a 200 status
export const errorXml = `<?xml version="1.0" encoding="utf-8"?>
<error><message>Rate limit exceeded.</message></error>`;
