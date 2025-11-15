import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertJobSchema } from "@shared/schema";
import { generateRecommendation, assignJob, runPreCheck } from "./aiEngine";
import multer from "multer";
import xlsx from "xlsx";

export async function registerRoutes(app: Express): Promise<Server> {
  // Configure multer for file uploads
  const upload = multer({ storage: multer.memoryStorage() });

  // ===== JOB ROUTES =====
  
  // Get all jobs
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await storage.getAllJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  // Simulate SAP job fetch
  app.get("/api/jobs/sap", async (req, res) => {
    try {
      // Simulate fetching jobs from SAP
      const sapJobs = [
        {
          jobId: `SAP-${Date.now()}-001`,
          jobType: "Propeller Maintenance",
          priority: "HIGH",
          requiredSkills: ["Structural Repair", "Hydraulics"],
          requiredCertifications: ["A&P License"],
          estimatedDuration: 300,
          requiredParts: ["PART-PROP-001"],
          requiredSlotType: "Medium Maintenance",
          description: "Propeller system maintenance and inspection",
          status: "READY",
          assignedTechId: null,
          assignedSlotId: null,
          completedTime: null,
        },
        {
          jobId: `SAP-${Date.now()}-002`,
          jobType: "Wing Flap Adjustment",
          priority: "MEDIUM",
          requiredSkills: ["Structural Repair"],
          requiredCertifications: ["A&P License"],
          estimatedDuration: 150,
          requiredParts: [],
          requiredSlotType: "Light Maintenance",
          description: "Adjust wing flap mechanisms",
          status: "READY",
          assignedTechId: null,
          assignedSlotId: null,
          completedTime: null,
        },
      ];

      // Create jobs in storage
      const createdJobs = await Promise.all(
        sapJobs.map((job) => storage.createJob(job))
      );

      res.json({ message: "Jobs fetched from SAP", jobs: createdJobs });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch from SAP" });
    }
  });

  // Get jobs by status
  app.get("/api/jobs/status/:status", async (req, res) => {
    try {
      const { status } = req.params;
      const jobs = await storage.getJobsByStatus(status);
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch jobs by status" });
    }
  });

  // Get single job
  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const job = await storage.getJobById(id);
      
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      
      res.json(job);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch job" });
    }
  });

  // Create job
  app.post("/api/jobs", async (req, res) => {
    try {
      const validatedData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(validatedData);
      res.status(201).json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid job data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create job" });
    }
  });

  // Update job
  app.patch("/api/jobs/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedJob = await storage.updateJob(id, updates);
      
      if (!updatedJob) {
        return res.status(404).json({ error: "Job not found" });
      }
      
      res.json(updatedJob);
    } catch (error) {
      res.status(500).json({ error: "Failed to update job" });
    }
  });

  // Delete job
  app.delete("/api/jobs/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteJob(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Job not found" });
      }
      
      res.json({ message: "Job deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete job" });
    }
  });

  // ===== TECHNICIAN ROUTES =====
  
  // Get all technicians
  app.get("/api/technicians", async (req, res) => {
    try {
      const technicians = await storage.getAllTechnicians();
      res.json(technicians);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch technicians" });
    }
  });

  // Get available technicians
  app.get("/api/technicians/available", async (req, res) => {
    try {
      const technicians = await storage.getAvailableTechnicians();
      res.json(technicians);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch available technicians" });
    }
  });

  // Get single technician
  app.get("/api/technicians/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const technician = await storage.getTechnicianById(id);
      
      if (!technician) {
        return res.status(404).json({ error: "Technician not found" });
      }
      
      res.json(technician);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch technician" });
    }
  });

  // Update technician
  app.patch("/api/technicians/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedTech = await storage.updateTechnician(id, updates);
      
      if (!updatedTech) {
        return res.status(404).json({ error: "Technician not found" });
      }
      
      res.json(updatedTech);
    } catch (error) {
      res.status(500).json({ error: "Failed to update technician" });
    }
  });

  // ===== PARTS ROUTES =====
  
  // Get all parts
  app.get("/api/parts", async (req, res) => {
    try {
      const parts = await storage.getAllParts();
      res.json(parts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parts" });
    }
  });

  // Get single part
  app.get("/api/parts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const part = await storage.getPartById(id);
      
      if (!part) {
        return res.status(404).json({ error: "Part not found" });
      }
      
      res.json(part);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch part" });
    }
  });

  // Update part
  app.patch("/api/parts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedPart = await storage.updatePart(id, updates);
      
      if (!updatedPart) {
        return res.status(404).json({ error: "Part not found" });
      }
      
      res.json(updatedPart);
    } catch (error) {
      res.status(500).json({ error: "Failed to update part" });
    }
  });

  // ===== HANGAR SLOT ROUTES =====
  
  // Get all hangar slots
  app.get("/api/slots", async (req, res) => {
    try {
      const slots = await storage.getAllHangarSlots();
      res.json(slots);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch slots" });
    }
  });

  // Get available slots (optionally by type)
  app.get("/api/slots/available", async (req, res) => {
    try {
      const { type } = req.query;
      const slots = await storage.getAvailableSlots(type as string);
      res.json(slots);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch available slots" });
    }
  });

  // Get single slot
  app.get("/api/slots/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const slot = await storage.getHangarSlotById(id);
      
      if (!slot) {
        return res.status(404).json({ error: "Slot not found" });
      }
      
      res.json(slot);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch slot" });
    }
  });

  // Update slot
  app.patch("/api/slots/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedSlot = await storage.updateHangarSlot(id, updates);
      
      if (!updatedSlot) {
        return res.status(404).json({ error: "Slot not found" });
      }
      
      res.json(updatedSlot);
    } catch (error) {
      res.status(500).json({ error: "Failed to update slot" });
    }
  });

  // ===== AI RECOMMENDATION ROUTES =====
  
  // Get AI recommendation for a job
  app.get("/api/ai/recommend/:jobId", async (req, res) => {
    try {
      const { jobId } = req.params;
      const recommendation = await generateRecommendation(jobId);
      
      if (!recommendation) {
        return res.status(404).json({ error: "Job not found" });
      }
      
      res.json(recommendation);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate recommendation" });
    }
  });

  // Pre-check job status (parts, slots)
  app.post("/api/ai/precheck/:jobId", async (req, res) => {
    try {
      const { jobId } = req.params;
      const job = await storage.getJobByJobId(jobId);
      
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }
      
      const result = await runPreCheck(job);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to run pre-check" });
    }
  });

  // Assign job to technician and slot
  app.post("/api/ai/assign", async (req, res) => {
    try {
      const { jobId, technicianId, slotId } = req.body;
      
      if (!jobId || !technicianId || !slotId) {
        return res.status(400).json({
          error: "Missing required fields: jobId, technicianId, slotId",
        });
      }
      
      const result = await assignJob(jobId, technicianId, slotId);
      
      if (!result.success) {
        return res.status(400).json({ error: result.message });
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to assign job" });
    }
  });

  // Bulk assign jobs
  app.post("/api/ai/assign-bulk", async (req, res) => {
    try {
      const { assignments } = req.body as {
        assignments: Array<{ jobId: string; technicianId: string; slotId: string }>;
      };
      
      if (!assignments || !Array.isArray(assignments)) {
        return res.status(400).json({ error: "Invalid assignments data" });
      }
      
      const results = await Promise.all(
        assignments.map(async ({ jobId, technicianId, slotId }) => {
          const result = await assignJob(jobId, technicianId, slotId);
          return { jobId, ...result };
        })
      );
      
      const successes = results.filter((r) => r.success);
      const failures = results.filter((r) => !r.success);
      
      res.json({
        success: failures.length === 0,
        message: `Assigned ${successes.length} jobs, ${failures.length} failed`,
        results,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to process bulk assignment" });
    }
  });

  // ===== ANALYTICS ROUTES =====
  
  // Get job statistics
  app.get("/api/analytics/jobs", async (req, res) => {
    try {
      const allJobs = await storage.getAllJobs();
      
      const stats = {
        total: allJobs.length,
        byStatus: {
          ready: allJobs.filter(j => j.status === "READY").length,
          assigned: allJobs.filter(j => j.status === "ASSIGNED").length,
          partsAwaiting: allJobs.filter(j => j.status === "PARTS_AWAITING").length,
          slotAwaiting: allJobs.filter(j => j.status === "SLOT_AWAITING").length,
          completed: allJobs.filter(j => j.status === "COMPLETED").length,
        },
        byPriority: {
          critical: allJobs.filter(j => j.priority === "CRITICAL").length,
          high: allJobs.filter(j => j.priority === "HIGH").length,
          medium: allJobs.filter(j => j.priority === "MEDIUM").length,
          low: allJobs.filter(j => j.priority === "LOW").length,
        },
        avgDuration: Math.round(
          allJobs.reduce((sum, j) => sum + j.estimatedDuration, 0) / allJobs.length
        ),
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch job statistics" });
    }
  });

  // Get technician performance
  app.get("/api/analytics/technicians", async (req, res) => {
    try {
      const allTechs = await storage.getAllTechnicians();
      
      const stats = allTechs.map(tech => ({
        id: tech.id,
        techId: tech.techId,
        name: tech.name,
        status: tech.currentStatus,
        onTimePercentage: tech.onTimePercentage,
        avgDurationDeviation: tech.avgDurationDeviation,
        skillCount: tech.skills.length,
        certificationCount: tech.certifications.length,
      }));
      
      res.json({
        technicians: stats,
        summary: {
          total: allTechs.length,
          available: allTechs.filter(t => t.currentStatus === "free").length,
          busy: allTechs.filter(t => t.currentStatus === "busy").length,
          avgOnTimePercentage: Math.round(
            allTechs.reduce((sum, t) => sum + t.onTimePercentage, 0) / allTechs.length
          ),
        },
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch technician statistics" });
    }
  });

  // Get slot utilization
  app.get("/api/analytics/slots", async (req, res) => {
    try {
      const allSlots = await storage.getAllHangarSlots();
      
      const stats = {
        total: allSlots.length,
        occupied: allSlots.filter(s => s.isOccupied).length,
        available: allSlots.filter(s => !s.isOccupied).length,
        byType: {
          heavy: {
            total: allSlots.filter(s => s.slotType === "Heavy Maintenance").length,
            occupied: allSlots.filter(s => s.slotType === "Heavy Maintenance" && s.isOccupied).length,
          },
          medium: {
            total: allSlots.filter(s => s.slotType === "Medium Maintenance").length,
            occupied: allSlots.filter(s => s.slotType === "Medium Maintenance" && s.isOccupied).length,
          },
          light: {
            total: allSlots.filter(s => s.slotType === "Light Maintenance").length,
            occupied: allSlots.filter(s => s.slotType === "Light Maintenance" && s.isOccupied).length,
          },
        },
        utilizationRate: Math.round(
          (allSlots.filter(s => s.isOccupied).length / allSlots.length) * 100
        ),
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch slot statistics" });
    }
  });

  // ===== EVENTS SIMULATION ROUTES =====
  
  // Simulate random events
  app.post("/api/events/simulate", async (req, res) => {
    try {
      const events = [];
      
      // Randomly generate events
      const eventTypes = ["PART_ARRIVAL", "SLOT_OPENING", "EARLY_COMPLETION", "DELAY_PREDICTION"];
      const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];
      
      if (randomEvent === "PART_ARRIVAL") {
        const parts = await storage.getAllParts();
        const outOfStockParts = parts.filter(p => p.stock === 0);
        
        if (outOfStockParts.length > 0) {
          const randomPart = outOfStockParts[Math.floor(Math.random() * outOfStockParts.length)];
          await storage.updatePart(randomPart.id, { stock: 3, eta: null });
          
          events.push({
            type: "PART_ARRIVAL",
            message: `Part ${randomPart.partId} arrived in stock`,
            timestamp: new Date(),
            data: randomPart,
          });
        }
      } else if (randomEvent === "SLOT_OPENING") {
        const occupiedSlots = (await storage.getAllHangarSlots()).filter(s => s.isOccupied);
        
        if (occupiedSlots.length > 0) {
          const randomSlot = occupiedSlots[Math.floor(Math.random() * occupiedSlots.length)];
          await storage.updateHangarSlot(randomSlot.id, { isOccupied: false, currentJobId: null });
          
          events.push({
            type: "SLOT_OPENING",
            message: `Slot ${randomSlot.slotId} is now available`,
            timestamp: new Date(),
            data: randomSlot,
          });
        }
      } else if (randomEvent === "EARLY_COMPLETION") {
        const assignedJobs = await storage.getJobsByStatus("ASSIGNED");
        
        if (assignedJobs.length > 0) {
          const randomJob = assignedJobs[Math.floor(Math.random() * assignedJobs.length)];
          
          events.push({
            type: "EARLY_COMPLETION",
            message: `Job ${randomJob.jobId} completed ahead of schedule`,
            timestamp: new Date(),
            data: randomJob,
          });
        }
      } else if (randomEvent === "DELAY_PREDICTION") {
        const assignedJobs = await storage.getJobsByStatus("ASSIGNED");
        
        if (assignedJobs.length > 0) {
          const randomJob = assignedJobs[Math.floor(Math.random() * assignedJobs.length)];
          const delayMinutes = Math.floor(Math.random() * 60) + 30;
          
          events.push({
            type: "DELAY_PREDICTION",
            message: `Job ${randomJob.jobId} predicted to be delayed by ${delayMinutes} minutes`,
            timestamp: new Date(),
            data: { ...randomJob, predictedDelay: delayMinutes },
          });
        }
      }
      
      res.json({ events });
    } catch (error) {
      res.status(500).json({ error: "Failed to simulate events" });
    }
  });

  // ===== NATURAL LANGUAGE QUERY ROUTES =====
  
  // Process natural language query
  app.post("/api/query", async (req, res) => {
    try {
      const { query } = req.body;
      
      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "Query is required" });
      }
      
      const lowerQuery = query.toLowerCase();
      let result: any = null;
      
      // Pattern matching for common queries
      if (lowerQuery.includes("how many") && lowerQuery.includes("job")) {
        const jobs = await storage.getAllJobs();
        result = {
          answer: `There are ${jobs.length} total jobs in the system.`,
          data: { totalJobs: jobs.length },
        };
      } else if (lowerQuery.includes("available") && lowerQuery.includes("technician")) {
        const techs = await storage.getAvailableTechnicians();
        result = {
          answer: `There are ${techs.length} available technicians: ${techs.map(t => t.name).join(", ")}`,
          data: techs,
        };
      } else if (lowerQuery.includes("slot") && lowerQuery.includes("available")) {
        const slots = await storage.getAvailableSlots();
        result = {
          answer: `There are ${slots.length} available hangar slots: ${slots.map(s => s.slotId).join(", ")}`,
          data: slots,
        };
      } else if (lowerQuery.includes("critical") || lowerQuery.includes("urgent")) {
        const jobs = await storage.getAllJobs();
        const criticalJobs = jobs.filter(j => j.priority === "CRITICAL" || j.priority === "HIGH");
        result = {
          answer: `There are ${criticalJobs.length} high-priority jobs requiring attention.`,
          data: criticalJobs,
        };
      } else if (lowerQuery.includes("ready") && lowerQuery.includes("assign")) {
        const readyJobs = await storage.getJobsByStatus("READY");
        result = {
          answer: `There are ${readyJobs.length} jobs ready to be assigned.`,
          data: readyJobs,
        };
      } else if (lowerQuery.includes("best") && lowerQuery.includes("tech")) {
        const techs = await storage.getAllTechnicians();
        const bestTech = techs.sort((a, b) => b.onTimePercentage - a.onTimePercentage)[0];
        result = {
          answer: `The best performing technician is ${bestTech.name} with a ${bestTech.onTimePercentage}% on-time completion rate.`,
          data: bestTech,
        };
      } else if (lowerQuery.includes("part") && lowerQuery.includes("stock")) {
        const parts = await storage.getAllParts();
        const outOfStock = parts.filter(p => p.stock === 0);
        result = {
          answer: `${outOfStock.length} parts are out of stock: ${outOfStock.map(p => p.partId).join(", ")}`,
          data: outOfStock,
        };
      } else {
        result = {
          answer: "I'm not sure how to answer that. Try asking about available technicians, slots, job counts, or critical priorities.",
          data: null,
        };
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to process query" });
    }
  });

  // ===== FILE UPLOAD ROUTES =====
  
  // Upload Excel file with jobs
  app.post("/api/upload/excel", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      
      // Parse Excel file
      const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to JSON
      const data = xlsx.utils.sheet_to_json(worksheet);
      
      const importedJobs = [];
      const errors = [];
      
      // Process each row
      for (let i = 0; i < data.length; i++) {
        const row: any = data[i];
        
        try {
          // Map Excel columns to job schema
          const jobData = {
            jobId: row.jobId || row.JobID || `EXCEL-${Date.now()}-${i}`,
            jobType: row.jobType || row.JobType,
            priority: row.priority || row.Priority || "MEDIUM",
            requiredSkills: Array.isArray(row.requiredSkills) 
              ? row.requiredSkills 
              : (row.requiredSkills || row.RequiredSkills || "").split(",").map((s: string) => s.trim()).filter(Boolean),
            requiredCertifications: Array.isArray(row.requiredCertifications)
              ? row.requiredCertifications
              : (row.requiredCertifications || row.RequiredCertifications || "").split(",").map((s: string) => s.trim()).filter(Boolean),
            estimatedDuration: parseInt(row.estimatedDuration || row.EstimatedDuration || "0", 10),
            requiredParts: Array.isArray(row.requiredParts)
              ? row.requiredParts
              : (row.requiredParts || row.RequiredParts || "").split(",").map((s: string) => s.trim()).filter(Boolean),
            requiredSlotType: row.requiredSlotType || row.RequiredSlotType || "Light Maintenance",
            description: row.description || row.Description || "",
            status: row.status || row.Status || "READY",
            assignedTechId: null,
            assignedSlotId: null,
            completedTime: null,
          };
          
          // Validate using schema
          const validatedJob = insertJobSchema.parse(jobData);
          
          // Create job in storage
          const created = await storage.createJob(validatedJob);
          importedJobs.push(created);
        } catch (error: any) {
          errors.push({
            row: i + 1,
            error: error.message || "Invalid data",
            data: row,
          });
        }
      }
      
      res.json({
        success: errors.length === 0,
        message: `Imported ${importedJobs.length} jobs, ${errors.length} errors`,
        imported: importedJobs,
        errors,
      });
    } catch (error: any) {
      res.status(500).json({ 
        error: "Failed to process Excel file",
        details: error.message,
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
