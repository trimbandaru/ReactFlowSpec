import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { JobCard } from "@/components/JobCard";
import { AIRecommendationPanel } from "@/components/AIRecommendationPanel";
import { mockJobs, mockTechnicians } from "@/lib/mockData";

export default function JobQueue() {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showRecommendation, setShowRecommendation] = useState(false);

  //todo: remove mock functionality
  const readyJobs = mockJobs.filter((j) => j.status === "READY");
  const partsAwaitingJobs = mockJobs.filter((j) => j.status === "PARTS_AWAITING");
  const slotAwaitingJobs = mockJobs.filter((j) => j.status === "SLOT_AWAITING");
  const assignedJobs = mockJobs.filter((j) => j.status === "ASSIGNED" || j.status === "IN_PROGRESS");
  const completedJobs = mockJobs.filter((j) => j.status === "COMPLETED");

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
        "Perfect skill match",
        "Has required certifications",
        "Available during shift",
        "94% on-time rate",
      ],
    },
    {
      technician: mockTechnicians[2],
      score: 92,
      reasons: [
        "Strong skill match",
        "97% on-time rate",
        "Finishes early typically",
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
      "Matches required slot type",
      "Currently available",
      "Optimal location",
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Job Queue Management</h1>
        <p className="text-muted-foreground">Monitor and manage job assignments across all queues</p>
      </div>

      <Tabs defaultValue="ready" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ready" data-testid="tab-ready">
            Ready ({readyJobs.length})
          </TabsTrigger>
          <TabsTrigger value="parts" data-testid="tab-parts">
            Parts Awaiting ({partsAwaitingJobs.length})
          </TabsTrigger>
          <TabsTrigger value="slots" data-testid="tab-slots">
            Slot Awaiting ({slotAwaitingJobs.length})
          </TabsTrigger>
          <TabsTrigger value="assigned" data-testid="tab-assigned">
            Assigned ({assignedJobs.length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">
            Completed ({completedJobs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ready">
          <Card className="p-6">
            <div className="space-y-3">
              {readyJobs.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No jobs in ready queue</p>
              ) : (
                readyJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onViewRecommendation={handleViewRecommendation}
                  />
                ))
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="parts">
          <Card className="p-6">
            <div className="space-y-3">
              {partsAwaitingJobs.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No jobs waiting for parts</p>
              ) : (
                partsAwaitingJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="slots">
          <Card className="p-6">
            <div className="space-y-3">
              {slotAwaitingJobs.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No jobs waiting for slots</p>
              ) : (
                slotAwaitingJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="assigned">
          <Card className="p-6">
            <div className="space-y-3">
              {assignedJobs.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No assigned jobs</p>
              ) : (
                assignedJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="completed">
          <Card className="p-6">
            <div className="space-y-3">
              {completedJobs.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No completed jobs</p>
              ) : (
                completedJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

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
