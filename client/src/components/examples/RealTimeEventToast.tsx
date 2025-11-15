import { RealTimeEventToast } from '../RealTimeEventToast';

export default function RealTimeEventToastExample() {
  return (
    <div className="space-y-4 max-w-md">
      <RealTimeEventToast
        type="EARLY_COMPLETION"
        message="TECH-001 completed MRO-2024-003 ahead of schedule"
        suggestion="Assign next priority job MRO-2024-001 to Sarah Mitchell"
      />
      <RealTimeEventToast
        type="DELAY_PREDICTED"
        message="MRO-2024-002 running 30 mins behind schedule"
        suggestion="Add TECH-004 as helper or reschedule next job"
      />
      <RealTimeEventToast
        type="PARTS_ARRIVED"
        message="PART-AVI-042 now available in Warehouse B-05"
        suggestion="Move MRO-2024-002 from Parts Queue to Ready Queue"
      />
    </div>
  );
}
