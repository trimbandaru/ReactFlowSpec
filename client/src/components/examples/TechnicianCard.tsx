import { TechnicianCard } from '../TechnicianCard';

export default function TechnicianCardExample() {
  const mockTechnician = {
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
  };

  return (
    <TechnicianCard
      technician={mockTechnician}
      score={95}
      rank={1}
      isRecommendation={true}
      reasons={[
        "Perfect skill match for Engine Repair and Hydraulics",
        "Has required Engine Specialist certification",
        "Available during current shift",
        "Excellent performance: 94% on-time completion rate",
      ]}
    />
  );
}
