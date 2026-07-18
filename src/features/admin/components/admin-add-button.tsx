"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

type AdminAddButtonProps = {
  label: string;
  onClick?: () => void;
  href?: string;
};

export const AdminAddButton = ({ label, onClick, href }: AdminAddButtonProps) => {
  const content = (
    <>
      <Plus className="size-4" />
      {label}
    </>
  );

  if (href) {
    return (
      <Button type="button" size="sm" className="shrink-0 gap-1.5" asChild>
        <Link href={href}>{content}</Link>
      </Button>
    );
  }

  return (
    <Button type="button" size="sm" className="shrink-0 gap-1.5" onClick={onClick}>
      {content}
    </Button>
  );
};
