import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { authStorage } from "./replit_integrations/auth/storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Replit Auth first
  await setupAuth(app);
  registerAuthRoutes(app);

  // Protected Routes Middleware
  const protect = isAuthenticated;

  // Profile Routes
  app.get(api.profiles.get.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json(profile);
  });

  app.post(api.profiles.update.path, protect, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.profiles.update.input.parse(req.body);
      
      const profile = await storage.upsertProfile({
        ...input,
        userId,
      });
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Chama Routes
  app.get(api.chamas.list.path, protect, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const chamas = await storage.getChamasByUser(userId);
    res.json(chamas);
  });

  app.post(api.chamas.create.path, protect, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.chamas.create.input.parse(req.body);
      
      const chama = await storage.createChama({
        ...input,
        ownerId: userId,
        status: "draft",
      });

      // Add owner as first member
      await storage.addMember({
        chamaId: chama.id,
        userId: userId,
        status: "active",
        payoutOrder: 1,
      });

      res.status(201).json(chama);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.chamas.get.path, protect, async (req, res) => {
    const chama = await storage.getChama(Number(req.params.id));
    if (!chama) {
      return res.status(404).json({ message: "Chama not found" });
    }
    
    // In a real app we'd fetch these related records efficiently
    const members = await storage.getChamaMembers(chama.id);
    const contributions = await storage.getContributions(chama.id);
    
    res.json({ ...chama, members, contributions, payouts: [] });
  });

  app.post(api.chamas.join.path, protect, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const chamaId = Number(req.params.id);
      
      const existing = await storage.getMember(chamaId, userId);
      if (existing) {
        return res.status(400).json({ message: "Already a member" });
      }

      const member = await storage.addMember({
        chamaId,
        userId,
        status: "pending",
      });

      res.json(member);
    } catch (err) {
      res.status(500).json({ message: "Failed to join" });
    }
  });

  app.get(api.chamas.members.path, protect, async (req, res) => {
    const members = await storage.getChamaMembers(Number(req.params.id));
    res.json(members);
  });

  app.post(api.chamas.contribute.path, protect, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const chamaId = Number(req.params.id);
      const { amount } = req.body; // Mock payment

      const member = await storage.getMember(chamaId, userId);
      if (!member) {
        return res.status(403).json({ message: "Not a member" });
      }

      // Mock M-Pesa Payment Success
      await storage.createContribution({
        chamaId,
        memberId: member.id,
        cycleNumber: 1, // Logic for cycle tracking would go here
        amount,
        transactionId: `MPESA_${Date.now()}`,
      });

      res.json({ 
        success: true, 
        message: "Contribution received via M-Pesa", 
        transactionId: `MPESA_${Date.now()}` 
      });
    } catch (err) {
      res.status(500).json({ message: "Payment failed" });
    }
  });

  return httpServer;
}
