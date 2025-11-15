import type { Job, Technician, Part, HangarSlot, InsertJob, InsertTechnician, InsertPart, InsertHangarSlot } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Jobs
  getAllJobs(): Promise<Job[]>;
  getJobById(id: string): Promise<Job | undefined>;
  getJobByJobId(jobId: string): Promise<Job | undefined>;
  getJobsByStatus(status: string): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined>;
  deleteJob(id: string): Promise<boolean>;

  // Technicians
  getAllTechnicians(): Promise<Technician[]>;
  getTechnicianById(id: string): Promise<Technician | undefined>;
  getTechnicianByTechId(techId: string): Promise<Technician | undefined>;
  getAvailableTechnicians(): Promise<Technician[]>;
  createTechnician(tech: InsertTechnician): Promise<Technician>;
  updateTechnician(id: string, updates: Partial<Technician>): Promise<Technician | undefined>;

  // Parts
  getAllParts(): Promise<Part[]>;
  getPartById(id: string): Promise<Part | undefined>;
  getPartByPartId(partId: string): Promise<Part | undefined>;
  updatePart(id: string, updates: Partial<Part>): Promise<Part | undefined>;

  // Hangar Slots
  getAllHangarSlots(): Promise<HangarSlot[]>;
  getHangarSlotById(id: string): Promise<HangarSlot | undefined>;
  getAvailableSlots(slotType?: string): Promise<HangarSlot[]>;
  updateHangarSlot(id: string, updates: Partial<HangarSlot>): Promise<HangarSlot | undefined>;
}

export class MemStorage implements IStorage {
  private jobs: Map<string, Job>;
  private technicians: Map<string, Technician>;
  private parts: Map<string, Part>;
  private hangarSlots: Map<string, HangarSlot>;

  constructor() {
    this.jobs = new Map();
    this.technicians = new Map();
    this.parts = new Map();
    this.hangarSlots = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed Technicians
    const techData: Technician[] = [
      {
        id: randomUUID(),
        techId: "TECH-001",
        name: "Sarah Mitchell",
        skills: ["Engine Repair", "Hydraulics", "Structural Repair"],
        certifications: ["A&P License", "Engine Specialist"],
        shiftStart: "07:00",
        shiftEnd: "15:00",
        currentStatus: "free",
        currentJobId: null,
        onTimePercentage: 94,
        avgDurationDeviation: -5,
      },
      {
        id: randomUUID(),
        techId: "TECH-002",
        name: "James Rodriguez",
        skills: ["Avionics", "Electronics", "Environmental Systems"],
        certifications: ["Avionics Technician", "A&P License"],
        shiftStart: "08:00",
        shiftEnd: "16:00",
        currentStatus: "free",
        currentJobId: null,
        onTimePercentage: 89,
        avgDurationDeviation: 3,
      },
      {
        id: randomUUID(),
        techId: "TECH-003",
        name: "Emily Chen",
        skills: ["Engine Repair", "Fuel Systems", "Safety Inspection"],
        certifications: ["Engine Specialist", "Fuel Systems Certified"],
        shiftStart: "09:00",
        shiftEnd: "17:00",
        currentStatus: "free",
        currentJobId: null,
        onTimePercentage: 97,
        avgDurationDeviation: -8,
      },
      {
        id: randomUUID(),
        techId: "TECH-004",
        name: "Marcus Thompson",
        skills: ["Hydraulics", "Structural Repair", "Avionics"],
        certifications: ["A&P License"],
        shiftStart: "07:00",
        shiftEnd: "15:00",
        currentStatus: "free",
        currentJobId: null,
        onTimePercentage: 91,
        avgDurationDeviation: 2,
      },
    ];

    techData.forEach((tech) => this.technicians.set(tech.id, tech));

    // Seed Parts
    const partsData: Part[] = [
      {
        id: randomUUID(),
        partId: "PART-ENG-001",
        stock: 3,
        location: "Warehouse A-12",
        eta: null,
      },
      {
        id: randomUUID(),
        partId: "PART-HYD-023",
        stock: 5,
        location: "Warehouse B-05",
        eta: null,
      },
      {
        id: randomUUID(),
        partId: "PART-AVI-042",
        stock: 0,
        location: "On Order",
        eta: new Date("2024-01-17T14:00:00"),
      },
      {
        id: randomUUID(),
        partId: "PART-FUEL-011",
        stock: 2,
        location: "Warehouse C-03",
        eta: null,
      },
    ];

    partsData.forEach((part) => this.parts.set(part.id, part));

    // Seed Hangar Slots
    const slotsData: HangarSlot[] = [
      {
        id: randomUUID(),
        slotId: "SLOT-H1",
        slotType: "Heavy Maintenance",
        isOccupied: false,
        currentJobId: null,
      },
      {
        id: randomUUID(),
        slotId: "SLOT-H2",
        slotType: "Heavy Maintenance",
        isOccupied: false,
        currentJobId: null,
      },
      {
        id: randomUUID(),
        slotId: "SLOT-M1",
        slotType: "Medium Maintenance",
        isOccupied: false,
        currentJobId: null,
      },
      {
        id: randomUUID(),
        slotId: "SLOT-M2",
        slotType: "Medium Maintenance",
        isOccupied: false,
        currentJobId: null,
      },
      {
        id: randomUUID(),
        slotId: "SLOT-L1",
        slotType: "Light Maintenance",
        isOccupied: false,
        currentJobId: null,
      },
      {
        id: randomUUID(),
        slotId: "SLOT-L2",
        slotType: "Light Maintenance",
        isOccupied: false,
        currentJobId: null,
      },
    ];

    slotsData.forEach((slot) => this.hangarSlots.set(slot.id, slot));

    // Seed Jobs
    const jobsData: Job[] = [
      {
        id: randomUUID(),
        jobId: "MRO-2024-001",
        jobType: "Engine Overhaul",
        priority: "CRITICAL",
        requiredSkills: ["Engine Repair", "Hydraulics"],
        requiredCertifications: ["A&P License", "Engine Specialist"],
        estimatedDuration: 480,
        requiredParts: ["PART-ENG-001", "PART-HYD-023"],
        requiredSlotType: "Heavy Maintenance",
        description: "Complete engine overhaul for C-130 aircraft",
        status: "READY",
        assignedTechId: null,
        assignedSlotId: null,
        completedTime: null,
        createdTime: new Date("2024-01-15T08:00:00"),
      },
      {
        id: randomUUID(),
        jobId: "MRO-2024-002",
        jobType: "Avionics Upgrade",
        priority: "HIGH",
        requiredSkills: ["Avionics", "Electronics"],
        requiredCertifications: ["Avionics Technician"],
        estimatedDuration: 240,
        requiredParts: ["PART-AVI-042"],
        requiredSlotType: "Light Maintenance",
        description: "Navigation system upgrade",
        status: "PARTS_AWAITING",
        assignedTechId: null,
        assignedSlotId: null,
        completedTime: null,
        createdTime: new Date("2024-01-15T09:30:00"),
      },
      {
        id: randomUUID(),
        jobId: "MRO-2024-003",
        jobType: "Landing Gear Inspection",
        priority: "MEDIUM",
        requiredSkills: ["Structural Repair", "Hydraulics"],
        requiredCertifications: ["A&P License"],
        estimatedDuration: 180,
        requiredParts: [],
        requiredSlotType: "Medium Maintenance",
        description: "Routine landing gear inspection and maintenance",
        status: "ASSIGNED",
        assignedTechId: "TECH-001",
        assignedSlotId: "SLOT-M1",
        completedTime: null,
        createdTime: new Date("2024-01-15T07:00:00"),
      },
      {
        id: randomUUID(),
        jobId: "MRO-2024-004",
        jobType: "Fuel System Check",
        priority: "HIGH",
        requiredSkills: ["Fuel Systems", "Safety Inspection"],
        requiredCertifications: ["Fuel Systems Certified"],
        estimatedDuration: 120,
        requiredParts: ["PART-FUEL-011"],
        requiredSlotType: "Light Maintenance",
        description: "Pre-flight fuel system integrity check",
        status: "SLOT_AWAITING",
        assignedTechId: null,
        assignedSlotId: null,
        completedTime: null,
        createdTime: new Date("2024-01-15T10:00:00"),
      },
      {
        id: randomUUID(),
        jobId: "MRO-2024-005",
        jobType: "Cabin Pressure Test",
        priority: "MEDIUM",
        requiredSkills: ["Environmental Systems"],
        requiredCertifications: ["A&P License"],
        estimatedDuration: 90,
        requiredParts: [],
        requiredSlotType: "Light Maintenance",
        description: "Cabin pressurization system testing",
        status: "COMPLETED",
        assignedTechId: "TECH-002",
        assignedSlotId: "SLOT-L2",
        completedTime: new Date("2024-01-14T16:30:00"),
        createdTime: new Date("2024-01-14T14:00:00"),
      },
    ];

    jobsData.forEach((job) => this.jobs.set(job.id, job));

    // Update slot occupation for assigned job
    const slot = Array.from(this.hangarSlots.values()).find(s => s.slotId === "SLOT-M1");
    if (slot) {
      slot.isOccupied = true;
      slot.currentJobId = "MRO-2024-003";
      this.hangarSlots.set(slot.id, slot);
    }

    // Update technician status for assigned job
    const tech = Array.from(this.technicians.values()).find(t => t.techId === "TECH-001");
    if (tech) {
      tech.currentStatus = "busy";
      tech.currentJobId = "MRO-2024-003";
      this.technicians.set(tech.id, tech);
    }
  }

  // Job methods
  async getAllJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values());
  }

  async getJobById(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getJobByJobId(jobId: string): Promise<Job | undefined> {
    return Array.from(this.jobs.values()).find((job) => job.jobId === jobId);
  }

  async getJobsByStatus(status: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter((job) => job.status === status);
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const job: Job = {
      id,
      ...insertJob,
      assignedTechId: insertJob.assignedTechId ?? null,
      assignedSlotId: insertJob.assignedSlotId ?? null,
      completedTime: insertJob.completedTime ?? null,
      createdTime: new Date(),
    };
    this.jobs.set(id, job);
    return job;
  }

  async updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    
    const updatedJob = { ...job, ...updates };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  async deleteJob(id: string): Promise<boolean> {
    return this.jobs.delete(id);
  }

  // Technician methods
  async getAllTechnicians(): Promise<Technician[]> {
    return Array.from(this.technicians.values());
  }

  async getTechnicianById(id: string): Promise<Technician | undefined> {
    return this.technicians.get(id);
  }

  async getTechnicianByTechId(techId: string): Promise<Technician | undefined> {
    return Array.from(this.technicians.values()).find((tech) => tech.techId === techId);
  }

  async getAvailableTechnicians(): Promise<Technician[]> {
    return Array.from(this.technicians.values()).filter(
      (tech) => tech.currentStatus === "free"
    );
  }

  async createTechnician(insertTech: InsertTechnician): Promise<Technician> {
    const id = randomUUID();
    const technician: Technician = {
      id,
      ...insertTech,
      currentJobId: insertTech.currentJobId ?? null,
    };
    this.technicians.set(id, technician);
    return technician;
  }

  async updateTechnician(id: string, updates: Partial<Technician>): Promise<Technician | undefined> {
    const tech = this.technicians.get(id);
    if (!tech) return undefined;
    
    const updatedTech = { ...tech, ...updates };
    this.technicians.set(id, updatedTech);
    return updatedTech;
  }

  // Part methods
  async getAllParts(): Promise<Part[]> {
    return Array.from(this.parts.values());
  }

  async getPartById(id: string): Promise<Part | undefined> {
    return this.parts.get(id);
  }

  async getPartByPartId(partId: string): Promise<Part | undefined> {
    return Array.from(this.parts.values()).find((part) => part.partId === partId);
  }

  async updatePart(id: string, updates: Partial<Part>): Promise<Part | undefined> {
    const part = this.parts.get(id);
    if (!part) return undefined;
    
    const updatedPart = { ...part, ...updates };
    this.parts.set(id, updatedPart);
    return updatedPart;
  }

  // Hangar Slot methods
  async getAllHangarSlots(): Promise<HangarSlot[]> {
    return Array.from(this.hangarSlots.values());
  }

  async getHangarSlotById(id: string): Promise<HangarSlot | undefined> {
    return this.hangarSlots.get(id);
  }

  async getAvailableSlots(slotType?: string): Promise<HangarSlot[]> {
    let slots = Array.from(this.hangarSlots.values()).filter(
      (slot) => !slot.isOccupied
    );
    
    if (slotType) {
      slots = slots.filter((slot) => slot.slotType === slotType);
    }
    
    return slots;
  }

  async updateHangarSlot(id: string, updates: Partial<HangarSlot>): Promise<HangarSlot | undefined> {
    const slot = this.hangarSlots.get(id);
    if (!slot) return undefined;
    
    const updatedSlot = { ...slot, ...updates };
    this.hangarSlots.set(id, updatedSlot);
    return updatedSlot;
  }
}

export const storage = new MemStorage();
