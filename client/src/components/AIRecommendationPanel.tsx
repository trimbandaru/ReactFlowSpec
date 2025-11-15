import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { TechnicianCard } from "./TechnicianCard";
import { Badge } from "@/components/ui/badge";
import { Sparkles, MapPin, Clock, Loader2 } from "lucide-react";
import type { Job, Technician, HangarSlot } from "@shared/schema";

interface AIRecommendationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job | null;
  recommendations: Array<{
    technician: Technician;
    score: number;
    reasons: string[];
  }>;
  slotRecommendation: {
    slot: HangarSlot;
    reasons: string[];
  } | null;
  isLoading?: boolean;
  onApprove?: () => void;
  onOverride?: () => void;
  onReject?: () => void;
  onRecompute?: () => void;
}

export function AIRecommendationPanel({
  isOpen,
  onClose,
  job,
  recommendations,
  slotRecommendation,
  isLoading = false,
  onApprove,
  onOverride,
  onReject,
  onRecompute,
}: AIRecommendationPanelProps) {
  if (!job) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Recommendations
          </SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="space-y-6 py-6">
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Job Details</h3>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">{job.jobId}</span>
                    <Badge variant="outline">{job.priority}</Badge>
                  </div>
                  <p className="font-semibold">{job.jobType}</p>
                  <p className="text-sm text-muted-foreground">{job.description}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>Est. {Math.floor(job.estimatedDuration / 60)}h {job.estimatedDuration % 60}m</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-medium">Top Technician Recommendations</h3>
                {recommendations.length > 0 ? (
                  recommendations.map((rec, idx) => (
                    <TechnicianCard
                      key={rec.technician.techId}
                      technician={rec.technician}
                      score={rec.score}
                      reasons={rec.reasons}
                      isRecommendation={true}
                      rank={idx + 1}
                    />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No recommendations available</p>
                )}
              </div>

              {slotRecommendation && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium">Recommended Hangar Slot</h3>
                  <div className="p-4 border rounded-md space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{slotRecommendation.slot.slotId}</p>
                        <p className="text-sm text-muted-foreground">{slotRecommendation.slot.slotType}</p>
                      </div>
                      <Badge variant="outline">
                        <MapPin className="h-3 w-3 mr-1" />
                        Available
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      {slotRecommendation.reasons.map((reason, idx) => (
                        <div key={idx} className="text-xs text-muted-foreground">
                          • {reason}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        <SheetFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onReject?.();
              console.log('Rejected recommendation');
            }}
            data-testid="button-reject"
          >
            Reject
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              onRecompute?.();
              console.log('Recompute requested');
            }}
            data-testid="button-recompute"
          >
            Recompute
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              onOverride?.();
              console.log('Override initiated');
            }}
            data-testid="button-override"
          >
            Override
          </Button>
          <Button
            onClick={() => {
              onApprove?.();
              console.log('Approved recommendation');
            }}
            data-testid="button-approve"
          >
            Approve
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
