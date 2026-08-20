"use client";

import {
  APPROVAL_STATUS_LABELS,
  getPersianStatusLabel,
  labelOf,
} from "@/features/admin/utils/admin-labels.utils";
import { Badge } from "@/components/ui/badge";

const statusStyles: Record<string, string> = {
  ACTIVE: "rounded-full border-emerald-200 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500/15",
  INACTIVE: "rounded-full border-slate-200 bg-slate-50 text-slate-700 ring-1 ring-slate-500/10",
  SUSPENDED: "rounded-full border-amber-200 bg-amber-50 text-amber-900 ring-1 ring-amber-500/15",
  OPEN: "border-amber-200 bg-amber-50 text-amber-700",
  IN_PROGRESS: "border-blue-200 bg-blue-50 text-blue-700",
  RESOLVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CLOSED: "border-slate-200 bg-slate-50 text-slate-600",
  DISMISSED: "border-slate-200 bg-slate-50 text-slate-600",
  DRAFT: "border-slate-200 bg-slate-50 text-slate-600",
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  ARCHIVED: "border-slate-200 bg-slate-50 text-slate-600",
  UNREAD: "border-amber-200 bg-amber-50 text-amber-700",
  READ: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending_upload: "border-amber-200 bg-amber-50 text-amber-700",
  uploading: "border-blue-200 bg-blue-50 text-blue-700",
  converting: "border-blue-200 bg-blue-50 text-blue-700",
  ready: "border-emerald-200 bg-emerald-50 text-emerald-700",
  failed: "border-rose-200 bg-rose-50 text-rose-700",
};

const approvalStyles: Record<string, string> = {
  APPROVED: "rounded-full border-emerald-200 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500/15",
  PENDING: "rounded-full border-amber-200 bg-amber-50 text-amber-900 ring-1 ring-amber-500/15",
  REJECTED: "rounded-full border-rose-200 bg-rose-50 text-rose-800 ring-1 ring-rose-500/15",
  CHANGES_REQUESTED: "rounded-full border-orange-200 bg-orange-50 text-orange-900 ring-1 ring-orange-500/20",
};

export const AdminEntityBadge = ({ status }: { status?: string | null }) => {
  if (!status) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant="outline" className={statusStyles[status] ?? ""}>
      {getPersianStatusLabel(status)}
    </Badge>
  );
};

export const AdminPromotionBadge = ({
  tier,
  label,
}: {
  tier?: number | null;
  label?: string | null;
}) => {
  if (!label && (!tier || tier <= 0)) {
    return <span className="text-muted-foreground">—</span>;
  }

  const tone =
    tier === 3
      ? "border-red-200 bg-red-50 text-red-700"
      : tier === 4
        ? "border-purple-200 bg-purple-50 text-purple-700"
        : tier === 2
          ? "border-blue-200 bg-blue-50 text-blue-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700";

  return (
    <Badge variant="outline" className={tone}>
      {label ?? "ارتقاء"}
    </Badge>
  );
};

export const AdminApprovalBadge = ({ status }: { status?: string | null }) => {
  if (!status) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant="outline" className={approvalStyles[status] ?? ""}>
      {labelOf(APPROVAL_STATUS_LABELS, status)}
    </Badge>
  );
};
