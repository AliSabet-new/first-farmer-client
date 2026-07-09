"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

type AdminAddButtonProps = {
  label: string;
  onClick: () => void;
};

export const AdminAddButton = ({ label, onClick }: AdminAddButtonProps) => (
  <Button type="button" size="sm" className="shrink-0 gap-1.5" onClick={onClick}>
    <Plus className="size-4" />
    {label}
  </Button>
);
