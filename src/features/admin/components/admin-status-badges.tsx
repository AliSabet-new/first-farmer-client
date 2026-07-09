"use client";

import {
  APPROVAL_STATUS_LABELS,
  getPersianStatusLabel,
  labelOf,
} from "@/features/admin/utils/admin-labels.utils";
import { Badge } from "@/components/ui/badge";

const statusStyles: Record<string, string> = {
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  INACTIVE: "border-slate-200 bg-slate-50 text-slate-600",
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
  APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-700",
};

export const AdminEntityBadge = ({ status }: { status?: string | null }) => {
  if (!status) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant="outline" className={statusStyles[status] ?? ""}>
      {getPersianStatusLabel(status)}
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
