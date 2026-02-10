import { db } from "./db";
import { 
  users, profiles, chamas, chamaMembers, contributions, payouts,
  type InsertUser, type InsertProfile, type InsertChama, type InsertMember,
  type InsertContribution
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Users & Profiles
  getUser(id: string): Promise<typeof users.$inferSelect | undefined>;
  getProfile(userId: string): Promise<typeof profiles.$inferSelect | undefined>;
  upsertProfile(profile: InsertProfile): Promise<typeof profiles.$inferSelect>;

  // Chamas
  createChama(chama: InsertChama): Promise<typeof chamas.$inferSelect>;
  getChamas(): Promise<typeof chamas.$inferSelect[]>;
  getChama(id: number): Promise<typeof chamas.$inferSelect | undefined>;
  getChamasByUser(userId: string): Promise<typeof chamas.$inferSelect[]>;

  // Members
  addMember(member: InsertMember): Promise<typeof chamaMembers.$inferSelect>;
  getMember(chamaId: number, userId: string): Promise<typeof chamaMembers.$inferSelect | undefined>;
  getChamaMembers(chamaId: number): Promise<(typeof chamaMembers.$inferSelect & { user: typeof users.$inferSelect })[]>;
  
  // Contributions
  createContribution(contribution: InsertContribution): Promise<typeof contributions.$inferSelect>;
  getContributions(chamaId: number): Promise<typeof contributions.$inferSelect[]>;
}

export class DatabaseStorage implements IStorage {
  // Users & Profiles
  async getUser(id: string) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getProfile(userId: string) {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async upsertProfile(profileData: InsertProfile) {
    const [profile] = await db
      .insert(profiles)
      .values(profileData)
      .onConflictDoUpdate({
        target: profiles.userId,
        set: profileData,
      })
      .returning();
    return profile;
  }

  // Chamas
  async createChama(chamaData: InsertChama) {
    const [chama] = await db.insert(chamas).values(chamaData).returning();
    return chama;
  }

  async getChamas() {
    return await db.select().from(chamas);
  }

  async getChama(id: number) {
    const [chama] = await db.select().from(chamas).where(eq(chamas.id, id));
    return chama;
  }

  async getChamasByUser(userId: string) {
    // Get chamas where user is a member or owner
    const memberChamas = await db.select({ chama: chamas })
      .from(chamas)
      .innerJoin(chamaMembers, eq(chamas.id, chamaMembers.chamaId))
      .where(eq(chamaMembers.userId, userId));
    
    return memberChamas.map(m => m.chama);
  }

  // Members
  async addMember(memberData: InsertMember) {
    const [member] = await db.insert(chamaMembers).values(memberData).returning();
    return member;
  }

  async getMember(chamaId: number, userId: string) {
    const [member] = await db.select()
      .from(chamaMembers)
      .where(and(eq(chamaMembers.chamaId, chamaId), eq(chamaMembers.userId, userId)));
    return member;
  }

  async getChamaMembers(chamaId: number) {
    return await db.select({
        ...chamaMembers._.columns,
        user: users
      })
      .from(chamaMembers)
      .innerJoin(users, eq(chamaMembers.userId, users.id))
      .where(eq(chamaMembers.chamaId, chamaId));
  }

  // Contributions
  async createContribution(data: InsertContribution) {
    const [contribution] = await db.insert(contributions).values(data).returning();
    return contribution;
  }

  async getContributions(chamaId: number) {
    return await db.select().from(contributions).where(eq(contributions.chamaId, chamaId));
  }
}

export const storage = new DatabaseStorage();
