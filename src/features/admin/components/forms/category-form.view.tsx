"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { DropZone } from "@/components/drop-zone";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/features/admin/api/admin.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import {
  AdminSelectField,
  AdminTextField,
  CATEGORY_DOMAIN_OPTIONS,
  ENTITY_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { CategoryAttributeFieldsEditor } from "@/features/admin/components/forms/category-attribute-fields-editor.view";
import type { CategoryAttributeField } from "@/features/category/category-attribute-fields.utils";
import { normalizeCategoryAttributeFields } from "@/features/category/category-attribute-fields.utils";

const ROOT_PARENT_VALUE = "__root__";

type CategoryFormProps = {
  record?: Record<string, unknown>;
  isPending: boolean;
  mode: "create" | "edit";
  onSave: (body: Record<string, unknown>) => void;
};

export const CategoryForm = ({ record, isPending, mode, onSave }: CategoryFormProps) => {
  const [domain, setDomain] = useState(String(record?.domain ?? "CLASSIFIED"));
  const [parentId, setParentId] = useState(
    record?.parentId != null ? String(record.parentId) : ROOT_PARENT_VALUE,
  );
  const [name, setName] = useState(String(record?.name ?? ""));
  const [status, setStatus] = useState(String(record?.status ?? "ACTIVE"));
  const [sortOrder, setSortOrder] = useState(String(record?.sortOrder ?? "0"));
  const [attributeFields, setAttributeFields] = useState<CategoryAttributeField[]>(
    normalizeCategoryAttributeFields(record?.attributeFields),
  );
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [clearIcon, setClearIcon] = useState(false);

  useEffect(() => {
    setDomain(String(record?.domain ?? "CLASSIFIED"));
    setParentId(record?.parentId != null ? String(record.parentId) : ROOT_PARENT_VALUE);
    setName(String(record?.name ?? ""));
    setStatus(String(record?.status ?? "ACTIVE"));
    setSortOrder(String(record?.sortOrder ?? "0"));
    setAttributeFields(normalizeCategoryAttributeFields(record?.attributeFields));
    setIconFile(null);
    setClearIcon(false);
  }, [record]);

  const parentsQuery = useQuery({
    queryKey: ["admin", "categories", "parents", domain],
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("categories", {
        page: 0,
        limit: 100,
        domain,
        status: "ACTIVE",
      });
      return response.data.data ?? [];
    },
  });

  const currentId = record?.id != null ? Number(record.id) : null;

  const parentOptions = useMemo(() => {
    const rows = (parentsQuery.data ?? [])
      .filter((item) => {
        const id = Number(item.id);
        if (!Number.isFinite(id) || id <= 0) return false;
        if (currentId != null && id === currentId) return false;
        return true;
      })
      .map((item) => ({
        value: String(item.id),
        label: String(item.name ?? `#${item.id}`),
      }));

    return [{ value: ROOT_PARENT_VALUE, label: "بدون والد (دسته اصلی)" }, ...rows];
  }, [parentsQuery.data, currentId]);

  const handleDomainChange = (value: string | null) => {
    const next = value ?? "CLASSIFIED";
    setDomain(next);
    setParentId(ROOT_PARENT_VALUE);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({
      domain,
      parentId: parentId === ROOT_PARENT_VALUE || !parentId ? null : Number(parentId),
      name: name.trim(),
      status,
      sortOrder: Number(sortOrder) || 0,
      attributeFields: normalizeCategoryAttributeFields(attributeFields),
      iconFile,
      clearIcon,
    });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminSelectField
        label="دامنه"
        value={domain}
        onChange={handleDomainChange}
        options={[...CATEGORY_DOMAIN_OPTIONS]}
        disabled={mode === "edit"}
      />
      <AdminSelectField
        label="دسته والد"
        value={parentId}
        onChange={(value) => setParentId(value ?? ROOT_PARENT_VALUE)}
        options={parentOptions}
        isLoading={parentsQuery.isLoading || parentsQuery.isFetching}
        placeholder="بدون والد (دسته اصلی)"
      />
      <AdminTextField label="نام" value={name} onChange={setName} />
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground" dir="ltr">
          slug auto: {`avalkeshavarz-category-${name.trim() ? name.trim().replace(/\s+/g, "-").toLowerCase() : "..."}`}
        </p>
      </div>
      <CategoryAttributeFieldsEditor
        value={attributeFields}
        disabled={isPending}
        onChange={setAttributeFields}
      />
      <DropZone
        label="آیکن دسته"
        value={iconFile}
        onChange={(file) => {
          setIconFile(file);
          if (file) setClearIcon(false);
        }}
        preview={
          clearIcon
            ? null
            : typeof record?.icon === "string"
              ? resolveStorageUrl(record.icon)
              : null
        }
        accept="image/*"
        previewHeight="h-24"
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={clearIcon}
          onChange={(event) => {
            setClearIcon(event.target.checked);
            if (event.target.checked) setIconFile(null);
          }}
        />
        حذف آیکن فعلی
      </label>
      <AdminSelectField
        label="وضعیت"
        value={status}
        onChange={(value) => setStatus(value ?? "ACTIVE")}
        options={[...ENTITY_STATUS_OPTIONS]}
      />
      <AdminTextField label="ترتیب" value={sortOrder} onChange={setSortOrder} dir="ltr" />
      <Button type="submit" className="w-full" disabled={isPending || !name.trim()}>
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد دسته" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
