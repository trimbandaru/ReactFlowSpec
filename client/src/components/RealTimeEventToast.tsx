import { AlertCircle, CheckCircle, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface RealTimeEventToastProps {
  type: 'EARLY_COMPLETION' | 'DELAY_PREDICTED' | 'PARTS_ARRIVED' | 'SLOT_OPENED';
  message: string;
  suggestion: string;
  onApprove?: () => void;
  onDismiss?: () => void;
}

export function RealTimeEventToast({
  type,
  message,
  suggestion,
  onApprove,
  onDismiss,
}: RealTimeEventToastProps) {
  const eventConfig = {
    EARLY_COMPLETION: {
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950/20",
      title: "Early Completion",
    },
    DELAY_PREDICTED: {
      icon: AlertCircle,
      color: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-950/20",
      title: "Delay Predicted",
    },
    PARTS_ARRIVED: {
      icon: CheckCircle,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950/20",
      title: "Parts Arrived",
    },
    SLOT_OPENED: {
      icon: MapPin,
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-950/20",
      title: "Slot Available",
    },
  };

  const config = eventConfig[type];
  const EventIcon = config.icon;

  return (
    <Card className={`p-4 ${config.bgColor} border-l-4`} data-testid={`toast-event-${type.toLowerCase()}`}>
      <div className="flex gap-3">
        <EventIcon className={`h-5 w-5 ${config.color} flex-shrink-0 mt-0.5`} />
        <div className="flex-1 space-y-2">
          <div>
            <h4 className="font-semibold text-sm">{config.title}</h4>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">AI Suggestion: {suggestion}</p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => {
                onApprove?.();
                console.log('Event approved:', type);
              }}
              data-testid="button-approve-event"
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onDismiss?.();
                console.log('Event dismissed:', type);
              }}
              data-testid="button-dismiss-event"
            >
              Dismiss
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
