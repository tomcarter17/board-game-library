CREATE TABLE "group_games" (
	"group_id" uuid NOT NULL,
	"game_id" uuid NOT NULL,
	"shared_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "group_games_group_id_game_id_pk" PRIMARY KEY("group_id","game_id")
);
--> statement-breakpoint
ALTER TABLE "group_games" ADD CONSTRAINT "group_games_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "group_games" ADD CONSTRAINT "group_games_game_id_games_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."games"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "group_games_game_id_idx" ON "group_games" USING btree ("game_id");