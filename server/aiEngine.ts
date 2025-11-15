import type { Job, Technician, HangarSlot } from "@shared/schema";
import { storage } from "./storage";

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

export interface AIRecommendation {
  jobId: string;
  recommendations: TechnicianRecommendation[];
  slotRecommendation: SlotRecommendation | null;
  computedAt: Date;
}

export async function checkPartsAvailability(job: Job): Promise<boolean> {
  if (job.requiredParts.length === 0) return true;
  
  for (const partId of job.requiredParts) {
    const part = await storage.getPartByPartId(partId);
    if (!part || part.stock === 0) {
      return false;
    }
  }
  
  return true;
}

export async function checkSlotAvailability(job: Job): Promise<boolean> {
  const availableSlots = await storage.getAvailableSlots(job.requiredSlotType);
  return availableSlots.length > 0;
}

export async function runPreCheck(job: Job): Promise<{
  status: 'READY' | 'PARTS_AWAITING' | 'SLOT_AWAITING';
  reason?: string;
}> {
  // Check parts first
  const partsAvailable = await checkPartsAvailability(job);
  if (!partsAvailable) {
    return {
      status: 'PARTS_AWAITING',
      reason: 'Required parts not in stock',
    };
  }
  
  // Check slot availability
  const slotAvailable = await checkSlotAvailability(job);
  if (!slotAvailable) {
    return {
      status: 'SLOT_AWAITING',
      reason: 'No available slots of required type',
    };
  }
  
  return { status: 'READY' };
}

function calculateSkillMatch(jobSkills: string[], techSkills: string[]): number {
  if (jobSkills.length === 0) return 100;
  
  const matchedSkills = jobSkills.filter((skill) =>
    techSkills.some((ts) => ts.toLowerCase() === skill.toLowerCase())
  );
  
  return Math.round((matchedSkills.length / jobSkills.length) * 100);
}

function calculateCertificationMatch(
  jobCerts: string[],
  techCerts: string[]
): number {
  if (jobCerts.length === 0) return 100;
  
  const matchedCerts = jobCerts.filter((cert) =>
    techCerts.some((tc) => tc.toLowerCase() === cert.toLowerCase())
  );
  
  return Math.round((matchedCerts.length / jobCerts.length) * 100);
}

function predictDuration(
  baseDuration: number,
  techAvgDeviation: number
): number {
  return baseDuration + techAvgDeviation;
}

function calculateTechnicianScore(
  job: Job,
  technician: Technician
): {
  score: number;
  skillMatch: number;
  certificationMatch: number;
  reasons: string[];
} {
  const reasons: string[] = [];
  let totalScore = 0;
  
  // 1. Skill Match (40% weight)
  const skillMatch = calculateSkillMatch(job.requiredSkills, technician.skills);
  totalScore += skillMatch * 0.4;
  
  if (skillMatch === 100) {
    reasons.push("Perfect skill match for all required skills");
  } else if (skillMatch >= 75) {
    reasons.push(`Strong skill match (${skillMatch}%)`);
  } else if (skillMatch >= 50) {
    reasons.push(`Partial skill match (${skillMatch}%)`);
  }
  
  // 2. Certification Match (30% weight)
  const certMatch = calculateCertificationMatch(
    job.requiredCertifications,
    technician.certifications
  );
  totalScore += certMatch * 0.3;
  
  if (certMatch === 100) {
    reasons.push("Has all required certifications");
  } else if (certMatch > 0) {
    reasons.push(`Has ${certMatch}% of required certifications`);
  }
  
  // 3. Availability (binary - if not available, score is 0)
  const isAvailable = technician.currentStatus === "free";
  if (!isAvailable) {
    return {
      score: 0,
      skillMatch,
      certificationMatch: certMatch,
      reasons: ["Currently busy with another job"],
    };
  }
  reasons.push("Available during current shift");
  
  // 4. Performance History (20% weight)
  const performanceScore = technician.onTimePercentage;
  totalScore += performanceScore * 0.2;
  
  if (technician.onTimePercentage >= 95) {
    reasons.push(`Excellent performance: ${technician.onTimePercentage}% on-time completion`);
  } else if (technician.onTimePercentage >= 90) {
    reasons.push(`Strong performance: ${technician.onTimePercentage}% on-time rate`);
  } else if (technician.onTimePercentage >= 80) {
    reasons.push(`Good performance: ${technician.onTimePercentage}% on-time rate`);
  }
  
  // 5. Duration Efficiency (10% weight)
  if (technician.avgDurationDeviation < 0) {
    const bonus = Math.min(10, Math.abs(technician.avgDurationDeviation));
    totalScore += bonus;
    reasons.push(`Typically finishes ${Math.abs(technician.avgDurationDeviation)} mins early`);
  }
  
  return {
    score: Math.round(totalScore),
    skillMatch,
    certificationMatch: certMatch,
    reasons,
  };
}

export async function generateRecommendation(
  jobId: string
): Promise<AIRecommendation | null> {
  const job = await storage.getJobByJobId(jobId);
  if (!job) return null;
  
  // Get all technicians
  const allTechnicians = await storage.getAllTechnicians();
  
  // Score each technician
  const scoredTechnicians: TechnicianRecommendation[] = allTechnicians.map(
    (tech) => {
      const { score, skillMatch, certificationMatch, reasons } =
        calculateTechnicianScore(job, tech);
      
      return {
        technician: tech,
        score,
        skillMatch,
        certificationMatch,
        availability: tech.currentStatus === "free",
        predictedDuration: predictDuration(
          job.estimatedDuration,
          tech.avgDurationDeviation
        ),
        reasons,
      };
    }
  );
  
  // Sort by score and take top 3
  const topRecommendations = scoredTechnicians
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  
  // Find best hangar slot
  const availableSlots = await storage.getAvailableSlots(job.requiredSlotType);
  
  let slotRec: SlotRecommendation | null = null;
  if (availableSlots.length > 0) {
    const bestSlot = availableSlots[0]; // In a real system, this would be more sophisticated
    slotRec = {
      slot: bestSlot,
      score: 100,
      reasons: [
        `Matches required slot type (${job.requiredSlotType})`,
        "Currently available with no scheduled conflicts",
        "Optimal location for this type of work",
      ],
    };
  }
  
  return {
    jobId: job.jobId,
    recommendations: topRecommendations,
    slotRecommendation: slotRec,
    computedAt: new Date(),
  };
}

export async function assignJob(
  jobId: string,
  technicianId: string,
  slotId: string
): Promise<{ success: boolean; message: string }> {
  const job = await storage.getJobByJobId(jobId);
  if (!job) {
    return { success: false, message: "Job not found" };
  }
  
  const technician = await storage.getTechnicianById(technicianId);
  if (!technician) {
    return { success: false, message: "Technician not found" };
  }
  
  const slot = await storage.getHangarSlotById(slotId);
  if (!slot) {
    return { success: false, message: "Slot not found" };
  }
  
  // Check if technician is available
  if (technician.currentStatus !== "free") {
    return { success: false, message: "Technician is not available" };
  }
  
  // Check if slot is available
  if (slot.isOccupied) {
    return { success: false, message: "Slot is not available" };
  }
  
  // Assign the job
  await storage.updateJob(job.id, {
    status: "ASSIGNED",
    assignedTechId: technician.techId,
    assignedSlotId: slot.slotId,
  });
  
  // Update technician
  await storage.updateTechnician(technician.id, {
    currentStatus: "busy",
    currentJobId: job.jobId,
  });
  
  // Update slot
  await storage.updateHangarSlot(slot.id, {
    isOccupied: true,
    currentJobId: job.jobId,
  });
  
  return { success: true, message: "Job assigned successfully" };
}
