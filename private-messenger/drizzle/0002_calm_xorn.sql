CREATE TABLE "messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"group_id" integer NOT NULL,
	"sender_id" integer NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_group_id_sender_id_group_members_group_id_user_id_fk" FOREIGN KEY ("group_id","sender_id") REFERENCES "public"."group_members"("group_id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "group_time_idx" ON "messages" USING btree ("group_id","created_at");--> statement-breakpoint
ALTER TABLE "group_members" ADD CONSTRAINT "group_members_user_id_group_id_unique" UNIQUE("user_id","group_id");