import { AIRecommendationPanel } from '../AIRecommendationPanel';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export default function AIRecommendationPanelExample() {
  const [isOpen, setIsOpen] = useState(false);

  const mockJob = {
    id: "1",
    jobId: "MRO-2024-001",
    jobType: "Engine Overhaul",
    priority: "CRITICAL",
    requiredSkills: ["Engine Repair", "Hydraulics"],
    requiredCertifications: ["A&P License", "Engine Specialist"],
    estimatedDuration: 480,
    requiredParts: ["PART-ENG-001"],
    requiredSlotType: "Heavy Maintenance",
    description: "Complete engine overhaul for C-130 aircraft",
    status: "READY",
    assignedTechId: null,
    assignedSlotId: null,
    completedTime: null,
    createdTime: new Date(),
  };

  const mockRecommendations = [
    {
      technician: {
        id: "1",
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
      score: 95,
      reasons: [
        "Perfect skill match for Engine Repair and Hydraulics",
        "Has required Engine Specialist certification",
        "Available during current shift",
        "Excellent performance: 94% on-time completion",
      ],
    },
    {
      technician: {
        id: "3",
        techId: "TECH-003",
        name: "Emily Chen",
        skills: ["Engine Repair", "Fuel Systems"],
        certifications: ["Engine Specialist", "Fuel Systems Certified"],
        shiftStart: "09:00",
        shiftEnd: "17:00",
        currentStatus: "free",
        currentJobId: null,
        onTimePercentage: 97,
        avgDurationDeviation: -8,
      },
      score: 92,
      reasons: [
        "Strong skill match for Engine Repair",
        "Has required Engine Specialist certification",
        "Outstanding 97% on-time rate",
        "Typically finishes 8 mins early",
      ],
    },
  ];

  const mockSlotRecommendation = {
    slot: {
      id: "1",
      slotId: "SLOT-H1",
      slotType: "Heavy Maintenance",
      isOccupied: false,
      currentJobId: null,
    },
    reasons: [
      "Matches required slot type (Heavy Maintenance)",
      "Currently available with no scheduled conflicts",
      "Optimal location for engine work",
    ],
  };

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>
        Open AI Recommendation Panel
      </Button>
      <AIRecommendationPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        job={mockJob}
        recommendations={mockRecommendations}
        slotRecommendation={mockSlotRecommendation}
      />
    </div>
  );
}
