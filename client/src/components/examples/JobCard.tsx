import { JobCard } from '../JobCard';

export default function JobCardExample() {
  const mockJob = {
    id: "1",
    jobId: "MRO-2024-001",
    jobType: "Engine Overhaul",
    priority: "CRITICAL",
    requiredSkills: ["Engine Repair", "Hydraulics", "Safety"],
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

  return (
    <JobCard
      job={mockJob}
      onViewRecommendation={(id) => console.log('View recommendation for', id)}
      onAssign={(id) => console.log('Assign job', id)}
    />
  );
}
