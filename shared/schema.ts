import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: text("job_id").notNull().unique(),
  jobType: text("job_type").notNull(),
  priority: text("priority").notNull(),
  requiredSkills: text("required_skills").array().notNull(),
  requiredCertifications: text("required_certifications").array().notNull(),
  estimatedDuration: integer("estimated_duration").notNull(),
  requiredParts: text("required_parts").array().notNull(),
  requiredSlotType: text("required_slot_type").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull(),
  assignedTechId: text("assigned_tech_id"),
  assignedSlotId: text("assigned_slot_id"),
  completedTime: timestamp("completed_time"),
  createdTime: timestamp("created_time").notNull().defaultNow(),
});

export const technicians = pgTable("technicians", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  techId: text("tech_id").notNull().unique(),
  name: text("name").notNull(),
  skills: text("skills").array().notNull(),
  certifications: text("certifications").array().notNull(),
  shiftStart: text("shift_start").notNull(),
  shiftEnd: text("shift_end").notNull(),
  currentStatus: text("current_status").notNull(),
  currentJobId: text("current_job_id"),
  onTimePercentage: integer("on_time_percentage").notNull(),
  avgDurationDeviation: integer("avg_duration_deviation").notNull(),
});

export const parts = pgTable("parts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partId: text("part_id").notNull().unique(),
  stock: integer("stock").notNull(),
  location: text("location").notNull(),
  eta: timestamp("eta"),
});

export const hangarSlots = pgTable("hangar_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slotId: text("slot_id").notNull().unique(),
  slotType: text("slot_type").notNull(),
  isOccupied: boolean("is_occupied").notNull(),
  currentJobId: text("current_job_id"),
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  createdTime: true,
});

export const insertTechnicianSchema = createInsertSchema(technicians).omit({
  id: true,
});

export const insertPartSchema = createInsertSchema(parts).omit({
  id: true,
});

export const insertHangarSlotSchema = createInsertSchema(hangarSlots).omit({
  id: true,
});

export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobs.$inferSelect;

export type InsertTechnician = z.infer<typeof insertTechnicianSchema>;
export type Technician = typeof technicians.$inferSelect;

export type InsertPart = z.infer<typeof insertPartSchema>;
export type Part = typeof parts.$inferSelect;

export type InsertHangarSlot = z.infer<typeof insertHangarSlotSchema>;
export type HangarSlot = typeof hangarSlots.$inferSelect;

export type JobStatus = 'READY' | 'PARTS_AWAITING' | 'SLOT_AWAITING' | 'ASSIGNED' | 'COMPLETED' | 'IN_PROGRESS';
export type Priority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface AIRecommendation {
  jobId: string;
  recommendations: TechnicianRecommendation[];
  slotRecommendation: SlotRecommendation;
  computedAt: Date;
}

export interface TechnicianRecommendation {
  technician: Technician;
  score: number;
  reasons: string[];
  skillMatch: number;
  certificationMatch: number;
  availability: boolean;
  predictedDuration: number;
}

export interface SlotRecommendation {
  slot: HangarSlot;
  score: number;
  reasons: string[];
}

export interface RealTimeEvent {
  id: string;
  type: 'EARLY_COMPLETION' | 'DELAY_PREDICTED' | 'PARTS_ARRIVED' | 'SLOT_OPENED';
  jobId: string;
  technicianId?: string;
  message: string;
  suggestion: string;
  timestamp: Date;
}
