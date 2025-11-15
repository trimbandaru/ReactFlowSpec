import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CheckCircle, TrendingUp, TrendingDown } from "lucide-react";
import type { Technician } from "@shared/schema";

interface TechnicianCardProps {
  technician: Technician;
  score?: number;
  reasons?: string[];
  isRecommendation?: boolean;
  rank?: number;
}

export function TechnicianCard({
  technician,
  score,
  reasons,
  isRecommendation = false,
  rank,
}: TechnicianCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const statusColors = {
    free: "bg-green-500",
    busy: "bg-red-500",
  };

  return (
    <Card className={`p-4 ${isRecommendation ? 'border-primary/20' : ''}`} data-testid={`card-technician-${technician.techId}`}>
      <div className="flex items-start gap-4">
        <div className="relative">
          <Avatar className="h-12 w-12">
            <AvatarFallback>{getInitials(technician.name)}</AvatarFallback>
          </Avatar>
          <div
            className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background ${
              statusColors[technician.currentStatus as keyof typeof statusColors]
            }`}
          />
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-base" data-testid={`text-tech-name-${technician.techId}`}>
                {technician.name}
              </h3>
              <p className="text-xs text-muted-foreground font-mono">{technician.techId}</p>
            </div>
            {isRecommendation && score !== undefined && (
              <div className="text-right">
                {rank && (
                  <div className="text-xs text-muted-foreground mb-1">Rank #{rank}</div>
                )}
                <div className="text-2xl font-bold text-primary" data-testid={`text-score-${technician.techId}`}>
                  {score}%
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1">
            {technician.skills.slice(0, 4).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {technician.skills.length > 4 && (
              <Badge variant="secondary" className="text-xs">
                +{technician.skills.length - 4}
              </Badge>
            )}
          </div>

          {isRecommendation && reasons && (
            <div className="space-y-1">
              {reasons.map((reason, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs">
                  <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{reason}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>Shift: {technician.shiftStart}-{technician.shiftEnd}</span>
            <span className="flex items-center gap-1">
              {technician.onTimePercentage >= 90 ? (
                <TrendingUp className="h-3 w-3 text-green-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              {technician.onTimePercentage}% on-time
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
