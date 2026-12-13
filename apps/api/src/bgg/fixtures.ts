// Hand-written in the format documented at https://boardgamegeek.com/wiki/page/BGG_XML_API2.
// Replace them with recorded responses once we have a BGG token

export const searchXml = `<?xml version="1.0" encoding="utf-8"?>
<items total="3" termsofuse="https://boardgamegeek.com/xmlapi/termsofuse">
  <item type="boardgame" id="13">
    <name type="primary" value="CATAN"/>
    <yearpublished value="1995" />
  </item>
  <item type="boardgame" id="926">
    <name type="alternate" value="Catan: Cities &amp; Knights"/>
    <yearpublished value="1998" />
  </item>
  <item type="boardgame" id="999999">
    <name type="primary" value="Catan Fan Game"/>
  </item>
</items>`;

export const emptySearchXml = `<?xml version="1.0" encoding="utf-8"?>
<items total="0" termsofuse="https://boardgamegeek.com/xmlapi/termsofuse"></items>`;

export const thingXml = `<?xml version="1.0" encoding="utf-8"?>
<items termsofuse="https://boardgamegeek.com/xmlapi/termsofuse">
  <item type="boardgame" id="13">
    <thumbnail>https://cf.geekdo-images.com/catan_t.jpg</thumbnail>
    <image>https://cf.geekdo-images.com/catan.jpg</image>
    <name type="primary" sortindex="1" value="CATAN" />
    <name type="alternate" sortindex="1" value="Die Siedler von Catan" />
    <description>Players try to be the dominant force on the island of Catan&#10;&#10;...</description>
    <yearpublished value="1995" />
    <minplayers value="3" />
    <maxplayers value="4" />
    <playingtime value="120" />
    <minplaytime value="60" />
    <maxplaytime value="120" />
    <minage value="10" />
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

export const errorXml = `<?xml version="1.0" encoding="utf-8"?>
<error><message>Rate limit exceeded.</message></error>`;
