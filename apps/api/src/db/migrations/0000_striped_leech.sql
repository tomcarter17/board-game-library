CREATE TABLE "games" (
	"id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"maximum_players" integer NOT NULL,
	"minimum_players" integer NOT NULL,
	"name" text NOT NULL,
	"play_count" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp NOT NULL
);
