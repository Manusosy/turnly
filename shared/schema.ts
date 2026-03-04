import { pgTable, text, serial, integer, boolean, timestamp, varchar, date, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { users } from "./models/auth";

export * from "./models/auth";

// === ENUMS ===
export const cyclePeriodEnum = ["daily", "weekly", "monthly"] as const;
export const payoutMethodEnum = ["random", "fixed"] as const;
export const memberStatusEnum = ["pending", "active", "late", "defaulted", "removed", "completed"] as const;
export const contributionStatusEnum = ["pending", "paid", "missed"] as const;
export const payoutStatusEnum = ["pending", "processing", "paid", "failed"] as const;
export const chamaStatusEnum = ["draft", "active", "paused", "frozen", "completed"] as const;
export const penaltyTypeEnum = ["late_fee", "default_penalty"] as const;
export const penaltyStatusEnum = ["pending", "paid", "waived"] as const;
export const riskSeverityEnum = ["low", "medium", "high", "critical"] as const;
export const riskStatusEnum = ["active", "resolved", "dismissed"] as const;

// === TABLE DEFINITIONS ===

// User Profiles (extends Replit Auth users)
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  fullName: text("full_name"),
  idNumber: text("id_number"),
  kraPin: text("kra_pin"),
  dateOfBirth: date("date_of_birth"),
  address: text("address"),
  phoneNumber: text("phone_number"),
  avatarUrl: text("avatar_url"),
  signatureUrl: text("signature_url"),
  trustLevel: integer("trust_level").default(1),
  isVerified: boolean("is_verified").default(false),
  kycTier: integer("kyc_tier").default(1), // 1=Basic, 2=Enhanced (Leaders), 3=Advanced
  kycApprovedBy: varchar("kyc_approved_by"), // Admin user ID
  kycApprovedAt: timestamp("kyc_approved_at"),
});

export const chamas = pgTable("chamas", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  amount: integer("amount").notNull(), // Contribution amount per cycle
  frequency: text("frequency", { enum: cyclePeriodEnum }).notNull(),
  maxMembers: integer("max_members").notNull(),
  durationCycles: integer("duration_cycles").notNull(), // How many cycles/rounds
  payoutMethod: text("payout_method", { enum: payoutMethodEnum }).default("random").notNull(),
  status: text("status", { enum: chamaStatusEnum }).default("draft").notNull(),
  startDate: timestamp("start_date"),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  chairpersonId: varchar("chairperson_id").references(() => users.id),
  treasurerId: varchar("treasurer_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chamaMembers = pgTable("chama_members", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  chamaId: integer("chama_id").notNull().references(() => chamas.id),
  joinDate: timestamp("join_date").defaultNow(),
  status: text("status", { enum: memberStatusEnum }).default("pending").notNull(),
  role: text("role").default("member").notNull(), // chairperson, treasurer, member
  payoutOrder: integer("payout_order"), // Assigned position in rotation
  totalContributed: integer("total_contributed").default(0),
  payoutReceived: boolean("payout_received").default(false),
});

export const contributions = pgTable("contributions", {
  id: serial("id").primaryKey(),
  chamaId: integer("chama_id").notNull().references(() => chamas.id),
  memberId: integer("member_id").notNull().references(() => chamaMembers.id),
  cycleNumber: integer("cycle_number").notNull(),
  amount: integer("amount").notNull(),
  paidAt: timestamp("paid_at"),
  status: text("status", { enum: contributionStatusEnum }).default("pending").notNull(),
  transactionId: text("transaction_id"), // M-Pesa reference
});

export const payouts = pgTable("payouts", {
  id: serial("id").primaryKey(),
  chamaId: integer("chama_id").notNull().references(() => chamas.id),
  memberId: integer("member_id").notNull().references(() => chamaMembers.id),
  cycleNumber: integer("cycle_number").notNull(),
  amount: integer("amount").notNull(),
  dueDate: timestamp("due_date"),
  paidAt: timestamp("paid_at"),
  platformFee: integer("platform_fee").default(0), // 3% retention
  status: text("status", { enum: payoutStatusEnum }).default("pending").notNull(),
});

export const invitations = pgTable("invitations", {
  id: serial("id").primaryKey(),
  chamaId: integer("chama_id").notNull().references(() => chamas.id),
  email: text("email").notNull(),
  role: text("role").default("member").notNull(),
  status: text("status").default("pending").notNull(), // pending, accepted, declined
  token: text("token").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === NEW TABLES FOR MVP CRITICAL FEATURES ===

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(), // 'chama', 'member', 'contribution', 'payout'
  entityId: integer("entity_id").notNull(),
  action: text("action").notNull(), // 'created', 'updated', 'state_transition', 'deleted'
  actorUserId: varchar("actor_user_id").notNull(),
  actorType: text("actor_type").default("user").notNull(), // 'user', 'admin', 'system'
  oldState: jsonb("old_state"),
  newState: jsonb("new_state"),
  metadata: jsonb("metadata"), // Additional context (e.g., reason, IP address)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const penalties = pgTable("penalties", {
  id: serial("id").primaryKey(),
  chamaId: integer("chama_id").notNull().references(() => chamas.id),
  memberId: integer("member_id").notNull().references(() => chamaMembers.id),
  cycleNumber: integer("cycle_number").notNull(),
  penaltyType: text("penalty_type", { enum: penaltyTypeEnum }).notNull(),
  amount: integer("amount").notNull(),
  reason: text("reason"),
  status: text("status", { enum: penaltyStatusEnum }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
});

export const riskFlags = pgTable("risk_flags", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(), // 'user', 'chama', 'member'
  entityId: varchar("entity_id").notNull(),
  flagType: text("flag_type").notNull(), // 'duplicate_account', 'rapid_join_exit', 'payment_anomaly'
  severity: text("severity", { enum: riskSeverityEnum }).default("low").notNull(),
  status: text("status", { enum: riskStatusEnum }).default("active").notNull(),
  description: text("description"),
  flaggedBy: varchar("flagged_by").notNull(), // user_id or 'system'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: varchar("resolved_by"),
});

export const chamaSettings = pgTable("chama_settings", {
  id: serial("id").primaryKey(),
  chamaId: integer("chama_id").notNull().unique().references(() => chamas.id),
  gracePeriodDays: integer("grace_period_days").default(3).notNull(),
  lateFeeAmount: integer("late_fee_amount").default(0),
  lateFeePercentage: integer("late_fee_percentage").default(0), // Percentage of contribution amount
  defaultThreshold: integer("default_threshold").default(2).notNull(), // Number of missed payments before default
  autoRemoveOnDefault: boolean("auto_remove_on_default").default(true).notNull(),
  partialRefundEnabled: boolean("partial_refund_enabled").default(false).notNull(),
  partialRefundPercentage: integer("partial_refund_percentage").default(0),
});

// === RELATIONS ===

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const chamasRelations = relations(chamas, ({ one, many }) => ({
  owner: one(users, {
    fields: [chamas.ownerId],
    references: [users.id],
  }),
  members: many(chamaMembers),
  contributions: many(contributions),
  payouts: many(payouts),
  invitations: many(invitations),
  penalties: many(penalties),
  settings: one(chamaSettings),
}));

export const chamaMembersRelations = relations(chamaMembers, ({ one, many }) => ({
  user: one(users, {
    fields: [chamaMembers.userId],
    references: [users.id],
  }),
  chama: one(chamas, {
    fields: [chamaMembers.chamaId],
    references: [chamas.id],
  }),
  contributions: many(contributions),
  payouts: many(payouts),
  penalties: many(penalties),
}));

export const contributionsRelations = relations(contributions, ({ one }) => ({
  chama: one(chamas, {
    fields: [contributions.chamaId],
    references: [chamas.id],
  }),
  member: one(chamaMembers, {
    fields: [contributions.memberId],
    references: [chamaMembers.id],
  }),
}));

export const payoutsRelations = relations(payouts, ({ one }) => ({
  chama: one(chamas, {
    fields: [payouts.chamaId],
    references: [chamas.id],
  }),
  member: one(chamaMembers, {
    fields: [payouts.memberId],
    references: [chamaMembers.id],
  }),
}));

export const invitationsRelations = relations(invitations, ({ one }) => ({
  chama: one(chamas, {
    fields: [invitations.chamaId],
    references: [chamas.id],
  }),
}));

export const penaltiesRelations = relations(penalties, ({ one }) => ({
  chama: one(chamas, {
    fields: [penalties.chamaId],
    references: [chamas.id],
  }),
  member: one(chamaMembers, {
    fields: [penalties.memberId],
    references: [chamaMembers.id],
  }),
}));

export const chamaSettingsRelations = relations(chamaSettings, ({ one }) => ({
  chama: one(chamas, {
    fields: [chamaSettings.chamaId],
    references: [chamas.id],
  }),
}));

// === TYPES ===

export type User = typeof users.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
export type Chama = typeof chamas.$inferSelect;
export type ChamaMember = typeof chamaMembers.$inferSelect;
export type Contribution = typeof contributions.$inferSelect;
export type Payout = typeof payouts.$inferSelect;
export type Invitation = typeof invitations.$inferSelect;
export type AuditLog = typeof auditLog.$inferSelect;
export type Penalty = typeof penalties.$inferSelect;
export type RiskFlag = typeof riskFlags.$inferSelect;
export type ChamaSettings = typeof chamaSettings.$inferSelect;

// === ADMIN CONFIGURATION TABLES ===

// Platform Configuration
export const platformConfig = pgTable("platform_config", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  value: text("value"),
  category: varchar("category", { length: 50 }), // 'api', 'branding', 'security', 'business', 'general'
  isEncrypted: boolean("is_encrypted").default(false),
  description: text("description"),
  updatedBy: varchar("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// White Label Settings
export const whiteLabelSettings = pgTable("white_label_settings", {
  id: serial("id").primaryKey(),
  platformName: text("platform_name").default("Turnly"),
  logoUrl: text("logo_url"),
  logoDarkUrl: text("logo_dark_url"),
  faviconUrl: text("favicon_url"),
  primaryColor: varchar("primary_color", { length: 7 }).default("#10b981"),
  secondaryColor: varchar("secondary_color", { length: 7 }).default("#0ea5e9"),
  supportEmail: varchar("support_email"),
  supportPhone: varchar("support_phone", { length: 20 }),
  companyAddress: text("company_address"),
  socialLinks: jsonb("social_links").default({}),
  termsOfService: text("terms_of_service"),
  privacyPolicy: text("privacy_policy"),
  dataProtectionAgreement: text("data_protection_agreement"),
  updatedBy: varchar("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type PlatformConfig = typeof platformConfig.$inferSelect;
export type WhiteLabelSettings = typeof whiteLabelSettings.$inferSelect;

export type InsertProfile = typeof profiles.$inferInsert;
export type InsertPlatformConfig = typeof platformConfig.$inferInsert;
export type InsertWhiteLabelSettings = typeof whiteLabelSettings.$inferInsert;

export type InsertChama = typeof chamas.$inferInsert;
export type InsertChamaMember = typeof chamaMembers.$inferInsert;
export type InsertContribution = typeof contributions.$inferInsert;
export type InsertPayout = typeof payouts.$inferInsert;
export type InsertInvitation = typeof invitations.$inferInsert;
export type InsertAuditLog = typeof auditLog.$inferInsert;
export type InsertPenalty = typeof penalties.$inferInsert;
export type InsertRiskFlag = typeof riskFlags.$inferInsert;
export type InsertChamaSettings = typeof chamaSettings.$inferInsert;

// === ZOD SCHEMAS FOR VALIDATION ===

export const insertChamaSchema = createInsertSchema(chamas);
export const insertChamaMemberSchema = createInsertSchema(chamaMembers);
export const insertContributionSchema = createInsertSchema(contributions);
export const insertPayoutSchema = createInsertSchema(payouts);
export const insertProfileSchema = createInsertSchema(profiles);

// === API RESPONSE TYPES ===

export interface ChamaWithDetails extends Chama {
  members: ChamaMember[];
  contributions: Contribution[];
  payouts: Payout[];
  settings?: ChamaSettings;
}
