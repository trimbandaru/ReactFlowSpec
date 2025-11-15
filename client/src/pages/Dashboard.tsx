import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatsCard } from "@/components/StatsCard";
import { JobCard } from "@/components/JobCard";
import { RealTimeEventToast } from "@/components/RealTimeEventToast";
import { AIRecommendationPanel } from "@/components/AIRecommendationPanel";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  Upload,
  Database,
  TrendingUp,
} from "lucide-react";
import { mockJobs, mockTechnicians } from "@/lib/mockData";
import { Input } from "@/components/ui/input";

export default function Dashboard() {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showRecommendation, setShowRecommendation] = useState(false);
  const [showEvent, setShowEvent] = useState(true);

  //todo: remove mock functionality
  const readyJobs = mockJobs.filter((j) => j.status === "READY");
  const assignedJobs = mockJobs.filter((j) => j.status === "ASSIGNED");
  const completedJobs = mockJobs.filter((j) => j.status === "COMPLETED");
  const partsAwaitingJobs = mockJobs.filter((j) => j.status === "PARTS_AWAITING");

  const handleViewRecommendation = (jobId: string) => {
    setSelectedJobId(jobId);
    setShowRecommendation(true);
  };

  //todo: remove mock functionality
  const selectedJob = mockJobs.find((j) => j.jobId === selectedJobId) || null;
  
  //todo: remove mock functionality
  const mockRecommendations = [
    {
      technician: mockTechnicians[0],
      score: 95,
      reasons: [
        "Perfect skill match for Engine Repair and Hydraulics",
        "Has required certifications",
        "Available during current shift",
        "Excellent 94% on-time completion rate",
      ],
    },
    {
      technician: mockTechnicians[2],
      score: 92,
      reasons: [
        "Strong skill match for Engine Repair",
        "Outstanding 97% on-time rate",
        "Typically finishes 8 mins early",
      ],
    },
  ];

  //todo: remove mock functionality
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">MRO Operations Dashboard</h1>
        <p className="text-muted-foreground">AI-powered job allocation and scheduling</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Jobs Completed"
          value={completedJobs.length}
          icon={CheckCircle}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Jobs in Queue"
          value={readyJobs.length}
          icon={Clock}
          subtitle="Ready for assignment"
        />
        <StatsCard
          title="Active Jobs"
          value={assignedJobs.length}
          icon={TrendingUp}
          subtitle="Currently assigned"
        />
        <StatsCard
          title="Parts Awaiting"
          value={partsAwaitingJobs.length}
          icon={AlertCircle}
          subtitle="Waiting for parts"
        />
      </div>

      <div className="flex gap-4">
        <Button onClick={() => console.log('Fetch from SAP')} data-testid="button-fetch-sap">
          <Database className="h-4 w-4 mr-2" />
          Fetch Jobs from SAP
        </Button>
        <div className="relative">
          <Input
            type="file"
            accept=".xlsx,.xls"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={(e) => console.log('File uploaded:', e.target.files?.[0])}
            data-testid="input-upload-excel"
          />
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Upload Excel File
          </Button>
        </div>
      </div>

      {showEvent && (
        <div className="fixed bottom-6 right-6 max-w-md z-50">
          <RealTimeEventToast
            type="EARLY_COMPLETION"
            message="TECH-001 completed MRO-2024-003 ahead of schedule"
            suggestion="Assign next priority job MRO-2024-001 to Sarah Mitchell"
            onApprove={() => setShowEvent(false)}
            onDismiss={() => setShowEvent(false)}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Ready Queue</h2>
            <span className="text-sm text-muted-foreground">{readyJobs.length} jobs</span>
          </div>
          <div className="space-y-3">
            {readyJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onViewRecommendation={handleViewRecommendation}
              />
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Parts Awaiting Queue</h2>
            <span className="text-sm text-muted-foreground">{partsAwaitingJobs.length} jobs</span>
          </div>
          <div className="space-y-3">
            {partsAwaitingJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Assigned Jobs</h2>
          <span className="text-sm text-muted-foreground">{assignedJobs.length} active</span>
        </div>
        <div className="space-y-3">
          {assignedJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </Card>

      <AIRecommendationPanel
        isOpen={showRecommendation}
        onClose={() => setShowRecommendation(false)}
        job={selectedJob}
        recommendations={mockRecommendations}
        slotRecommendation={mockSlotRecommendation}
        onApprove={() => {
          setShowRecommendation(false);
          console.log('Job assigned');
        }}
      />
    </div>
  );
}
