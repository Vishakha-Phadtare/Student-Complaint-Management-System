import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: "Pending" | "In Progress" | "Resolved";
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const statusConfig = {
    Pending: {
      className: "bg-status-pending text-status-pending-foreground hover:bg-status-pending/90",
    },
    "In Progress": {
      className: "bg-status-progress text-status-progress-foreground hover:bg-status-progress/90",
    },
    Resolved: {
      className: "bg-status-resolved text-status-resolved-foreground hover:bg-status-resolved/90",
    },
  };

  return (
    <Badge className={statusConfig[status].className}>
      {status}
    </Badge>
  );
};
