import { pgTable, text, serial, integer, boolean, timestamp, varchar, date } from "drizzle-orm/pg-core";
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

// === TABLE DEFINITIONS ===

// User Profiles (extends Replit Auth users)
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  phoneNumber: text("phone_number"),
  trustLevel: integer("trust_level").default(1),
  isVerified: boolean("is_verified").default(false),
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
  createdAt: timestamp("created_at").defaultNow(),
});

export const chamaMembers = pgTable("chama_members", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  chamaId: integer("chama_id").notNull().references(() => chamas.id),
  joinDate: timestamp("join_date").defaultNow(),
  status: text("status", { enum: memberStatusEnum }).default("pending").notNull(),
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
  status: text("status", { enum: payoutStatusEnum }).default("pending").notNull(),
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

// === INSERTS & TYPES ===

export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true });
export const insertChamaSchema = createInsertSchema(chamas).omit({ id: true, createdAt: true, startDate: true, status: true });
export const insertMemberSchema = createInsertSchema(chamaMembers).omit({ id: true, joinDate: true, status: true, totalContributed: true, payoutReceived: true });
export const insertContributionSchema = createInsertSchema(contributions).omit({ id: true, paidAt: true, status: true });

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type Chama = typeof chamas.$inferSelect;
export type InsertChama = z.infer<typeof insertChamaSchema>;

export type ChamaMember = typeof chamaMembers.$inferSelect;
export type InsertMember = z.infer<typeof insertMemberSchema>;

export type Contribution = typeof contributions.$inferSelect;
export type InsertContribution = z.infer<typeof insertContributionSchema>;

export type Payout = typeof payouts.$inferSelect;

// Extended types for API responses
export type ChamaWithMembers = Chama & {
  members: (ChamaMember & { user: typeof users.$inferSelect })[];
};

export type MemberWithUser = ChamaMember & {
  user: typeof users.$inferSelect;
  profile?: Profile;
};
