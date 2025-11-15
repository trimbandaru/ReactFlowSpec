import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatsCard } from "@/components/StatsCard";
import { JobCard } from "@/components/JobCard";
import { AIRecommendationPanel } from "@/components/AIRecommendationPanel";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  Upload,
  Database,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import type { Job } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showRecommendation, setShowRecommendation] = useState(false);
  const { toast } = useToast();

  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ['/api/jobs'],
  });

  const { data: recommendation, isLoading: isLoadingRecommendation } = useQuery<any>({
    queryKey: ['/api/ai/recommend', selectedJobId],
    enabled: !!selectedJobId && showRecommendation,
  });

  const sapMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('GET', '/api/jobs/sap');
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      toast({
        title: "Success",
        description: "Jobs fetched from SAP successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to fetch jobs from SAP",
        variant: "destructive",
      });
    },
  });

  const excelMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      return await fetch('/api/upload/excel', {
        method: 'POST',
        body: formData,
      }).then(r => r.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      toast({
        title: "Success",
        description: `Imported ${data.imported?.length || 0} jobs from Excel`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to upload Excel file",
        variant: "destructive",
      });
    },
  });

  const readyJobs = jobs.filter((j) => j.status === "READY");
  const assignedJobs = jobs.filter((j) => j.status === "ASSIGNED");
  const completedJobs = jobs.filter((j) => j.status === "COMPLETED");
  const partsAwaitingJobs = jobs.filter((j) => j.status === "PARTS_AWAITING");

  const handleViewRecommendation = (jobId: string) => {
    setSelectedJobId(jobId);
    setShowRecommendation(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      excelMutation.mutate(file);
    }
  };

  const selectedJob = jobs.find((j) => j.jobId === selectedJobId) || null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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
        <Button 
          onClick={() => sapMutation.mutate()} 
          data-testid="button-fetch-sap"
          disabled={sapMutation.isPending}
        >
          {sapMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Database className="h-4 w-4 mr-2" />
          )}
          Fetch Jobs from SAP
        </Button>
        <div className="relative">
          <Input
            type="file"
            accept=".xlsx,.xls"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={handleFileUpload}
            data-testid="input-upload-excel"
            disabled={excelMutation.isPending}
          />
          <Button variant="outline" disabled={excelMutation.isPending}>
            {excelMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Upload className="h-4 w-4 mr-2" />
            )}
            Upload Excel File
          </Button>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Ready for Assignment</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {readyJobs.slice(0, 6).map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onViewRecommendation={() => handleViewRecommendation(job.jobId)}
            />
          ))}
          {readyJobs.length === 0 && (
            <Card className="p-8 text-center text-muted-foreground col-span-full">
              No jobs ready for assignment
            </Card>
          )}
        </div>
      </div>

      <AIRecommendationPanel
        isOpen={showRecommendation}
        onClose={() => setShowRecommendation(false)}
        job={selectedJob}
        recommendations={recommendation?.recommendations || []}
        slotRecommendation={recommendation?.slotRecommendation || null}
        isLoading={isLoadingRecommendation}
        onApprove={async () => {
          if (recommendation && selectedJob) {
            const topRec = recommendation.recommendations[0];
            const slot = recommendation.slotRecommendation;
            
            if (topRec && slot) {
              try {
                await apiRequest('POST', '/api/ai/assign', {
                  jobId: selectedJob.jobId,
                  technicianId: topRec.technician.id,
                  slotId: slot.slot.id,
                });
                
                queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
                setShowRecommendation(false);
                toast({
                  title: "Job Assigned",
                  description: `Job ${selectedJob.jobId} assigned successfully`,
                });
              } catch (error) {
                toast({
                  title: "Error",
                  description: "Failed to assign job",
                  variant: "destructive",
                });
              }
            }
          }
        }}
      />
    </div>
  );
}
