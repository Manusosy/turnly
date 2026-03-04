-- Add audit_log table for immutable transaction history
CREATE TABLE "audit_log" (
  "id" serial PRIMARY KEY NOT NULL,
  "entity_type" text NOT NULL, -- 'chama', 'member', 'contribution', 'payout'
  "entity_id" integer NOT NULL,
  "action" text NOT NULL, -- 'created', 'updated', 'state_transition', 'deleted'
  "actor_user_id" varchar NOT NULL,
  "actor_type" text DEFAULT 'user' NOT NULL, -- 'user', 'admin', 'system'
  "old_state" jsonb,
  "new_state" jsonb,
  "metadata" jsonb, -- Additional context (e.g., reason, IP address)
  "created_at" timestamp DEFAULT now() NOT NULL
);

-- Add penalties table for late fees and defaults
CREATE TABLE "penalties" (
  "id" serial PRIMARY KEY NOT NULL,
  "chama_id" integer NOT NULL,
  "member_id" integer NOT NULL,
  "cycle_number" integer NOT NULL,
  "penalty_type" text NOT NULL, -- 'late_fee', 'default_penalty'
  "amount" integer NOT NULL,
  "reason" text,
  "status" text DEFAULT 'pending' NOT NULL, -- 'pending', 'paid', 'waived'
  "created_at" timestamp DEFAULT now() NOT NULL,
  "paid_at" timestamp
);

-- Add risk_flags table for compliance tracking
CREATE TABLE "risk_flags" (
  "id" serial PRIMARY KEY NOT NULL,
  "entity_type" text NOT NULL, -- 'user', 'chama', 'member'
  "entity_id" varchar NOT NULL,
  "flag_type" text NOT NULL, -- 'duplicate_account', 'rapid_join_exit', 'payment_anomaly'
  "severity" text DEFAULT 'low' NOT NULL, -- 'low', 'medium', 'high', 'critical'
  "status" text DEFAULT 'active' NOT NULL, -- 'active', 'resolved', 'dismissed'
  "description" text,
  "flagged_by" varchar NOT NULL, -- user_id or 'system'
  "created_at" timestamp DEFAULT now() NOT NULL,
  "resolved_at" timestamp,
  "resolved_by" varchar
);

-- Add chama_settings table for grace periods and penalties
CREATE TABLE "chama_settings" (
  "id" serial PRIMARY KEY NOT NULL,
  "chama_id" integer NOT NULL UNIQUE,
  "grace_period_days" integer DEFAULT 3 NOT NULL,
  "late_fee_amount" integer DEFAULT 0,
  "late_fee_percentage" integer DEFAULT 0, -- Percentage of contribution amount
  "default_threshold" integer DEFAULT 2 NOT NULL, -- Number of missed payments before default
  "auto_remove_on_default" boolean DEFAULT true NOT NULL,
  "partial_refund_enabled" boolean DEFAULT false NOT NULL,
  "partial_refund_percentage" integer DEFAULT 0
);

-- Add foreign key constraints
ALTER TABLE "penalties" ADD CONSTRAINT "penalties_chama_id_chamas_id_fk" FOREIGN KEY ("chama_id") REFERENCES "public"."chamas"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "penalties" ADD CONSTRAINT "penalties_member_id_chama_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."chama_members"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "chama_settings" ADD CONSTRAINT "chama_settings_chama_id_chamas_id_fk" FOREIGN KEY ("chama_id") REFERENCES "public"."chamas"("id") ON DELETE cascade ON UPDATE no action;

-- Create indexes for performance
CREATE INDEX "idx_audit_log_entity" ON "audit_log" ("entity_type", "entity_id");
CREATE INDEX "idx_audit_log_created_at" ON "audit_log" ("created_at" DESC);
CREATE INDEX "idx_penalties_member" ON "penalties" ("member_id", "status");
CREATE INDEX "idx_risk_flags_entity" ON "risk_flags" ("entity_type", "entity_id", "status");
CREATE INDEX "idx_risk_flags_severity" ON "risk_flags" ("severity", "status");
