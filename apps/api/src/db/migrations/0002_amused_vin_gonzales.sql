ALTER TABLE "games" ADD COLUMN "user_id" text NOT NULL;--> statement-breakpoint
CREATE INDEX "games_user_id_idx" ON "games" USING btree ("user_id");
