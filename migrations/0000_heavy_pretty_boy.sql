CREATE TABLE "chama_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"chama_id" integer NOT NULL,
	"join_date" timestamp DEFAULT now(),
	"status" text DEFAULT 'pending' NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"payout_order" integer,
	"total_contributed" integer DEFAULT 0,
	"payout_received" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "chamas" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"amount" integer NOT NULL,
	"frequency" text NOT NULL,
	"max_members" integer NOT NULL,
	"duration_cycles" integer NOT NULL,
	"payout_method" text DEFAULT 'random' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"start_date" timestamp,
	"owner_id" varchar NOT NULL,
	"chairperson_id" varchar,
	"treasurer_id" varchar,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "contributions" (
	"id" serial PRIMARY KEY NOT NULL,
	"chama_id" integer NOT NULL,
	"member_id" integer NOT NULL,
	"cycle_number" integer NOT NULL,
	"amount" integer NOT NULL,
	"paid_at" timestamp,
	"status" text DEFAULT 'pending' NOT NULL,
	"transaction_id" text
);
--> statement-breakpoint
CREATE TABLE "invitations" (
	"id" serial PRIMARY KEY NOT NULL,
	"chama_id" integer NOT NULL,
	"email" text NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "payouts" (
	"id" serial PRIMARY KEY NOT NULL,
	"chama_id" integer NOT NULL,
	"member_id" integer NOT NULL,
	"cycle_number" integer NOT NULL,
	"amount" integer NOT NULL,
	"due_date" timestamp,
	"paid_at" timestamp,
	"status" text DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"full_name" text,
	"id_number" text,
	"kra_pin" text,
	"date_of_birth" date,
	"address" text,
	"phone_number" text,
	"avatar_url" text,
	"signature_url" text,
	"trust_level" integer DEFAULT 1,
	"is_verified" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" jsonb NOT NULL,
	"expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar,
	"first_name" varchar,
	"last_name" varchar,
	"role" varchar DEFAULT 'user' NOT NULL,
	"is_kyc_verified" boolean DEFAULT false NOT NULL,
	"profile_image_url" varchar,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "chama_members" ADD CONSTRAINT "chama_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chama_members" ADD CONSTRAINT "chama_members_chama_id_chamas_id_fk" FOREIGN KEY ("chama_id") REFERENCES "public"."chamas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chamas" ADD CONSTRAINT "chamas_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chamas" ADD CONSTRAINT "chamas_chairperson_id_users_id_fk" FOREIGN KEY ("chairperson_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chamas" ADD CONSTRAINT "chamas_treasurer_id_users_id_fk" FOREIGN KEY ("treasurer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contributions" ADD CONSTRAINT "contributions_chama_id_chamas_id_fk" FOREIGN KEY ("chama_id") REFERENCES "public"."chamas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contributions" ADD CONSTRAINT "contributions_member_id_chama_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."chama_members"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_chama_id_chamas_id_fk" FOREIGN KEY ("chama_id") REFERENCES "public"."chamas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payouts" ADD CONSTRAINT "payouts_chama_id_chamas_id_fk" FOREIGN KEY ("chama_id") REFERENCES "public"."chamas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payouts" ADD CONSTRAINT "payouts_member_id_chama_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."chama_members"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire");