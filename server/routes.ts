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
