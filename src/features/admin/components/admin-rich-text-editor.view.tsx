"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import NextImage from "next/image";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Replace,
  Trash2,
  Underline,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api, apiForm } from "@/lib/api-client";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import {
  type ArticleImageAlign,
  buildArticleImageInlineStyle,
  DEFAULT_ARTICLE_IMAGE_ALIGN,
  DEFAULT_ARTICLE_IMAGE_WIDTH,
  MAX_ARTICLE_IMAGE_WIDTH,
  MIN_ARTICLE_IMAGE_WIDTH,
  normalizeArticleStoragePath,
  prepareArticleBodyForStorage,
  readArticleImageAlign,
  readArticleImageWidth,
  resolveArticleBodyHtml,
} from "@/features/articles/utils/article-body-html.utils";

type AdminRichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minHeightClassName?: string;
};

type UploadImageResponse = {
  status: string;
  message?: string;
  data?: { path: string; url?: string };
};

type DeleteImageResponse = {
  status: string;
  message?: string;
  data?: { path: string; deleted: boolean };
};

const getImageStoragePath = (img: HTMLImageElement): string => {
  const fromDataset = img.dataset.storagePath || img.getAttribute("data-storage-path");
  if (fromDataset?.trim()) return normalizeArticleStoragePath(fromDataset);
  return storagePathFromImageSrc(img.getAttribute("src") ?? "");
};

const deleteArticleBodyImage = async (imagePath: string) => {
  const path = normalizeArticleStoragePath(imagePath);
  if (!path.startsWith("public/articles/")) return;

  const response = await api.delete<DeleteImageResponse>("/admin/articles/body-image", {
    body: { path },
  });

  if (response.status !== "success") {
    throw new Error(response.message || "حذف تصویر ناموفق بود.");
  }
};

const INLINE_IMAGE_CLASS = "article-inline-image";
const INLINE_IMAGE_STYLE_CLASS =
  "max-h-[420px] rounded-lg border border-gray-200 bg-gray-50 object-contain";
const IMAGE_WIDTH_PRESETS = [25, 50, 75, 100] as const;

const readImageWidth = (img: HTMLImageElement) =>
  readArticleImageWidth(img.dataset.articleWidth || img.getAttribute("data-article-width"));

const readImageAlign = (img: HTMLImageElement): ArticleImageAlign =>
  readArticleImageAlign(img.dataset.articleAlign || img.getAttribute("data-article-align"));

const applyImageLayout = (
  img: HTMLImageElement,
  options?: { width?: number; align?: ArticleImageAlign },
) => {
  const width = options?.width ?? readImageWidth(img);
  const align = options?.align ?? readImageAlign(img);

  img.dataset.articleWidth = String(width);
  img.dataset.articleAlign = align;
  img.style.cssText = buildArticleImageInlineStyle(width, align);
  img.classList.remove("w-full");
};

const IMAGE_ALIGN_OPTIONS: { value: ArticleImageAlign; label: string; icon: React.ReactNode }[] = [
  { value: "right", label: "راست", icon: <AlignRight className="size-3.5" /> },
  { value: "center", label: "وسط", icon: <AlignCenter className="size-3.5" /> },
  { value: "left", label: "چپ", icon: <AlignLeft className="size-3.5" /> },
];

const exec = (command: string, value?: string) => {
  document.execCommand(command, false, value);
};

const normalizeHtml = (html: string) => {
  const trimmed = html.trim();
  if (!trimmed || trimmed === "<br>" || trimmed === "<div><br></div>") return "";
  return trimmed;
};

const uploadArticleBodyImage = async (file: File) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await apiForm.post<UploadImageResponse>("/admin/articles/upload-body-image", {
    body: formData,
  });

  if (response.status !== "success" || !response.data?.path) {
    throw new Error(response.message || "آپلود تصویر ناموفق بود.");
  }

  return response.data.path;
};

const storagePathFromImageSrc = (src: string): string => {
  const trimmed = src.trim();
  if (!trimmed || trimmed.startsWith("data:")) return "";

  try {
    const url = new URL(trimmed);
    return normalizeArticleStoragePath(url.pathname.replace(/^\/+/, ""));
  } catch {
    return normalizeArticleStoragePath(trimmed);
  }
};

const enhanceEditorImages = (root: HTMLElement) => {
  root.querySelectorAll("img").forEach((node) => {
    const img = node as HTMLImageElement;
    const pathFromAttr = img.getAttribute("data-storage-path");
    const pathFromDataset = img.dataset.storagePath;
    const pathFromSrc = storagePathFromImageSrc(img.getAttribute("src") ?? "");

    const storagePath = pathFromAttr || pathFromDataset || pathFromSrc;
    if (storagePath) {
      img.dataset.storagePath = storagePath;
    }

    img.alt = img.alt || "";
    img.draggable = false;
    img.classList.add(INLINE_IMAGE_CLASS);
    INLINE_IMAGE_STYLE_CLASS.split(" ").forEach((className) => {
      if (className) img.classList.add(className);
    });
    applyImageLayout(img);

    if (storagePath) {
      const displayUrl = resolveStorageUrl(storagePath) ?? storagePath;
      if (img.getAttribute("src") !== displayUrl) {
        img.src = displayUrl;
      }
    }
  });
};

const createInlineImage = (imagePath: string) => {
  const displayUrl = resolveStorageUrl(imagePath) ?? imagePath;
  const img = document.createElement("img");
  img.src = displayUrl;
  img.alt = "";
  img.draggable = false;
  img.dataset.storagePath = imagePath;
  img.className = cn(INLINE_IMAGE_CLASS, INLINE_IMAGE_STYLE_CLASS);
  applyImageLayout(img, { width: DEFAULT_ARTICLE_IMAGE_WIDTH, align: DEFAULT_ARTICLE_IMAGE_ALIGN });
  return img;
};

type ImageResizeHandleProps = {
  image: HTMLImageElement;
  containerRef: React.RefObject<HTMLDivElement | null>;
  onResize: (percent: number) => void;
  onResizeEnd: () => void;
};

const ImageResizeHandle = ({ image, containerRef, onResize, onResizeEnd }: ImageResizeHandleProps) => {
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const imageRect = image.getBoundingClientRect();

    setPosition({
      top: imageRect.bottom - containerRect.top - 8,
      left: imageRect.left - containerRect.left - 8,
    });
  }, [containerRef, image]);

  useEffect(() => {
    updatePosition();

    const container = containerRef.current;
    const resizeObserver = new ResizeObserver(updatePosition);
    resizeObserver.observe(image);
    container?.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);

    return () => {
      resizeObserver.disconnect();
      container?.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, [containerRef, image, updatePosition]);

  const handleMouseDown = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    const container = containerRef.current;
    if (!container) return;

    const startX = event.clientX;
    const startWidth = image.getBoundingClientRect().width;
    const editorWidth = container.clientWidth || 1;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = startX - moveEvent.clientX;
      const nextWidth = Math.min(editorWidth, Math.max(64, startWidth + delta));
      const percent = Math.round((nextWidth / editorWidth) * 100);
      onResize(percent);
      updatePosition();
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      onResizeEnd();
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <div
      role="presentation"
      title="تغییر اندازه تصویر"
      className="absolute z-10 size-4 cursor-nesw-resize rounded-full border-2 border-white bg-emerald-600 shadow-md"
      style={{ top: position.top, left: position.left }}
      onMouseDown={handleMouseDown}
    />
  );
};

export const AdminRichTextEditor = ({
  value,
  onChange,
  placeholder = "متن مقاله را اینجا بنویسید…",
  disabled = false,
  minHeightClassName = "min-h-[280px]",
}: AdminRichTextEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorSurfaceRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const replaceImageRef = useRef<HTMLImageElement | null>(null);
  const skipExternalSyncRef = useRef(false);
  const uploadPlaceholderRef = useRef<HTMLDivElement | null>(null);

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState<HTMLImageElement | null>(null);
  const [selectedImageWidth, setSelectedImageWidth] = useState(DEFAULT_ARTICLE_IMAGE_WIDTH);
  const [selectedImageAlign, setSelectedImageAlign] = useState<ArticleImageAlign>(DEFAULT_ARTICLE_IMAGE_ALIGN);

  const clearImageSelection = useCallback(() => {
    editorRef.current
      ?.querySelectorAll(`img.${INLINE_IMAGE_CLASS}`)
      .forEach((node) => node.classList.remove("ring-2", "ring-emerald-500", "ring-offset-2"));
    setSelectedImage(null);
    setSelectedImageWidth(DEFAULT_ARTICLE_IMAGE_WIDTH);
    setSelectedImageAlign(DEFAULT_ARTICLE_IMAGE_ALIGN);
  }, []);

  const selectImage = useCallback((img: HTMLImageElement) => {
    clearImageSelection();
    img.classList.add("ring-2", "ring-emerald-500", "ring-offset-2");
    setSelectedImage(img);
    setSelectedImageWidth(readImageWidth(img));
    setSelectedImageAlign(readImageAlign(img));
  }, [clearImageSelection]);

  useEffect(() => {
    const node = editorRef.current;
    if (!node || skipExternalSyncRef.current) {
      skipExternalSyncRef.current = false;
      return;
    }

    const nextHtml = value ? resolveArticleBodyHtml(value) : "";
    if (node.innerHTML !== nextHtml) {
      node.innerHTML = nextHtml;
      enhanceEditorImages(node);
      clearImageSelection();
    }
  }, [value, clearImageSelection]);

  const emitChange = useCallback(() => {
    const node = editorRef.current;
    if (!node) return;
    enhanceEditorImages(node);
    skipExternalSyncRef.current = true;
    const html = normalizeHtml(node.innerHTML);
    onChange(html ? prepareArticleBodyForStorage(html) : "");
  }, [onChange]);

  const saveSelection = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (!editorRef.current?.contains(range.commonAncestorContainer)) return;
    savedRangeRef.current = range.cloneRange();
  };

  const restoreSelection = () => {
    const editor = editorRef.current;
    const range = savedRangeRef.current;
    if (!editor || !range) return false;

    editor.focus();
    const selection = window.getSelection();
    if (!selection) return false;
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  };

  const removeUploadPlaceholder = () => {
    uploadPlaceholderRef.current?.remove();
    uploadPlaceholderRef.current = null;
  };

  const showUploadPlaceholder = () => {
    const editor = editorRef.current;
    if (!editor) return;

    removeUploadPlaceholder();

    const placeholder = document.createElement("div");
    placeholder.contentEditable = "false";
    placeholder.className =
      "my-4 flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-emerald-300 bg-emerald-50/80 text-sm text-emerald-800";
    placeholder.innerHTML =
      '<span class="inline-flex items-center gap-2"><svg class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>در حال آپلود تصویر…</span><span class="text-xs text-emerald-700">اینجا در متن قرار می‌گیرد</span>';

    if (restoreSelection()) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.collapse(true);
        range.insertNode(placeholder);
        range.setStartAfter(placeholder);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    } else {
      editor.appendChild(placeholder);
    }

    uploadPlaceholderRef.current = placeholder;
    placeholder.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const insertImageAtCursor = (imagePath: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    const img = createInlineImage(imagePath);
    const placeholder = uploadPlaceholderRef.current;

    if (placeholder?.parentNode) {
      placeholder.replaceWith(img);
      uploadPlaceholderRef.current = null;
    } else if (restoreSelection()) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.collapse(true);
        range.insertNode(img);

        const spacer = document.createElement("p");
        spacer.innerHTML = "<br>";
        img.after(spacer);

        const nextRange = document.createRange();
        nextRange.setStart(spacer, 0);
        nextRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(nextRange);
      }
    } else {
      editor.appendChild(img);
      const spacer = document.createElement("p");
      spacer.innerHTML = "<br>";
      editor.appendChild(spacer);
    }

    img.scrollIntoView({ behavior: "smooth", block: "center" });
    selectImage(img);
    emitChange();
  };

  const replaceSelectedImage = async (imagePath: string, target: HTMLImageElement) => {
    const oldPath = getImageStoragePath(target);
    const displayUrl = resolveStorageUrl(imagePath) ?? imagePath;
    target.src = displayUrl;
    target.dataset.storagePath = imagePath;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    selectImage(target);
    emitChange();

    if (oldPath && oldPath !== normalizeArticleStoragePath(imagePath)) {
      try {
        await deleteArticleBodyImage(oldPath);
      } catch {
        toast.message("تصویر جایگزین شد، اما حذف فایل قبلی از سرور ناموفق بود.");
      }
    }
  };

  const openImagePicker = (mode: "insert" | "replace") => {
    if (disabled || isUploadingImage) return;
    replaceImageRef.current = mode === "replace" ? selectedImage : null;
    if (mode === "insert") saveSelection();
    fileInputRef.current?.click();
  };

  const handleImagePick = async (file: File | undefined) => {
    if (!file || disabled || isUploadingImage) return;

    if (!file.type.startsWith("image/")) {
      toast.error("فقط فایل تصویری مجاز است.");
      return;
    }

    const replaceTarget = replaceImageRef.current;
    replaceImageRef.current = null;

    setIsUploadingImage(true);
    if (!replaceTarget) showUploadPlaceholder();

    try {
      const path = await uploadArticleBodyImage(file);
      if (replaceTarget) {
        await replaceSelectedImage(path, replaceTarget);
        toast.success("تصویر جایگزین شد.");
      } else {
        insertImageAtCursor(path);
        toast.success("تصویر در محل مکان‌نما قرار گرفت — می‌توانید جابه‌جا یا جایگزین کنید.");
      }
    } catch (error) {
      removeUploadPlaceholder();
      toast.error(error instanceof Error ? error.message : "آپلود تصویر ناموفق بود.");
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const getImageBlock = (img: HTMLImageElement): HTMLElement => {
    const editor = editorRef.current;
    if (!editor) return img;

    let node: HTMLElement | null = img;
    while (node.parentElement && node.parentElement !== editor) {
      node = node.parentElement;
    }
    return node ?? img;
  };

  const moveSelectedImage = (direction: "up" | "down") => {
    const editor = editorRef.current;
    if (!editor || !selectedImage) return;

    const block = getImageBlock(selectedImage);
    const sibling =
      direction === "up" ? block.previousElementSibling : block.nextElementSibling;

    if (!sibling) {
      toast.message(direction === "up" ? "بالاتر از این جا نیست." : "پایین‌تر از این جا نیست.");
      return;
    }

    if (direction === "up") {
      editor.insertBefore(block, sibling);
    } else {
      editor.insertBefore(sibling, block);
    }

    selectedImage.scrollIntoView({ behavior: "smooth", block: "center" });
    emitChange();
    toast.message("جای تصویر در متن تغییر کرد.");
  };

  const resizeSelectedImage = (percent: number, persist = true) => {
    if (!selectedImage) return;
    applyImageLayout(selectedImage, { width: percent, align: selectedImageAlign });
    setSelectedImageWidth(readImageWidth(selectedImage));
    if (persist) emitChange();
  };

  const alignSelectedImage = (align: ArticleImageAlign) => {
    if (!selectedImage) return;
    applyImageLayout(selectedImage, { width: selectedImageWidth, align });
    setSelectedImageAlign(align);
    emitChange();
  };

  const handleDeleteSelectedImage = async () => {
    if (!selectedImage) return;

    const storagePath = getImageStoragePath(selectedImage);
    const wrapper = selectedImage.parentElement;
    selectedImage.remove();
    if (wrapper?.tagName === "P" && wrapper.childNodes.length === 0) {
      wrapper.remove();
    }
    clearImageSelection();
    emitChange();

    if (!storagePath) {
      toast.message("تصویر از متن حذف شد.");
      return;
    }

    try {
      await deleteArticleBodyImage(storagePath);
      toast.success("تصویر از متن و سرور حذف شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حذف فایل تصویر از سرور ناموفق بود.");
    }
  };

  const handleEditorClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const img = target.closest(`img.${INLINE_IMAGE_CLASS}`) as HTMLImageElement | null;
    if (img && editorRef.current?.contains(img)) {
      event.preventDefault();
      selectImage(img);
      return;
    }
    clearImageSelection();
  };

  const handleLink = () => {
    const url = window.prompt("آدرس لینک را وارد کنید:", "https://");
    if (!url?.trim()) return;
    exec("createLink", url.trim());
    emitChange();
  };

  const toolbarButton = (
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    isLoading = false,
    isActive = false,
  ) => (
    <Button
      type="button"
      variant={isActive ? "secondary" : "ghost"}
      size="icon"
      className="size-8 shrink-0"
      disabled={disabled || isLoading}
      aria-label={label}
      onMouseDown={(event) => {
        event.preventDefault();
        onClick();
      }}
    >
      {isLoading ? <Loader2 className="size-4 animate-spin" /> : icon}
    </Button>
  );

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-900">متن مقاله</label>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-100 bg-gray-50/80 px-2 py-1.5">
          {toolbarButton("درشت", <Bold className="size-4" />, () => {
            exec("bold");
            emitChange();
          })}
          {toolbarButton("کج", <Italic className="size-4" />, () => {
            exec("italic");
            emitChange();
          })}
          {toolbarButton("زیرخط", <Underline className="size-4" />, () => {
            exec("underline");
            emitChange();
          })}
          {toolbarButton("عنوان ۲", <Heading2 className="size-4" />, () => {
            exec("formatBlock", "h2");
            emitChange();
          })}
          {toolbarButton("عنوان ۳", <Heading3 className="size-4" />, () => {
            exec("formatBlock", "h3");
            emitChange();
          })}
          {toolbarButton("لیست نقطه‌ای", <List className="size-4" />, () => {
            exec("insertUnorderedList");
            emitChange();
          })}
          {toolbarButton("لیست شماره‌دار", <ListOrdered className="size-4" />, () => {
            exec("insertOrderedList");
            emitChange();
          })}
          {toolbarButton("نقل‌قول", <Quote className="size-4" />, () => {
            exec("formatBlock", "blockquote");
            emitChange();
          })}
          {toolbarButton("لینک", <Link2 className="size-4" />, handleLink)}
          {toolbarButton(
            "درج تصویر در محل مکان‌نما",
            <ImagePlus className="size-4" />,
            () => openImagePicker("insert"),
            isUploadingImage && !replaceImageRef.current,
          )}
        </div>

        {selectedImage ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-emerald-100 bg-emerald-50/60 px-3 py-2">
            <NextImage
              src={selectedImage.src}
              alt=""
              width={80}
              height={48}
              unoptimized
              className="h-12 w-20 shrink-0 rounded-md border border-emerald-200 bg-white object-cover"
            />
            <span className="text-xs font-medium text-emerald-800">تصویر انتخاب‌شده در متن</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-xs"
              disabled={isUploadingImage}
              onClick={() => moveSelectedImage("up")}
            >
              <ArrowUp className="size-3.5" />
              بالاتر
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-xs"
              disabled={isUploadingImage}
              onClick={() => moveSelectedImage("down")}
            >
              <ArrowDown className="size-3.5" />
              پایین‌تر
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-xs"
              disabled={isUploadingImage}
              onClick={() => openImagePicker("replace")}
            >
              {isUploadingImage ? <Loader2 className="size-3.5 animate-spin" /> : <Replace className="size-3.5" />}
              جایگزینی
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-xs text-red-700 hover:text-red-800"
              onClick={() => void handleDeleteSelectedImage()}
            >
              <Trash2 className="size-3.5" />
              حذف از متن
            </Button>
            <div className="flex flex-wrap items-center gap-1.5 border-r border-emerald-200 pr-2">
              <span className="text-[11px] text-emerald-800">جایگاه:</span>
              {IMAGE_ALIGN_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  size="sm"
                  variant={selectedImageAlign === option.value ? "secondary" : "outline"}
                  className="h-7 gap-1 px-2 text-[11px]"
                  onClick={() => alignSelectedImage(option.value)}
                >
                  {option.icon}
                  {option.label}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 border-r border-emerald-200 pr-2">
              <span className="text-[11px] text-emerald-800">اندازه:</span>
              {IMAGE_WIDTH_PRESETS.map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={selectedImageWidth === preset ? "secondary" : "outline"}
                  className="h-7 px-2 text-[11px]"
                  onClick={() => resizeSelectedImage(preset)}
                >
                  {preset === 100 ? "تمام عرض" : `${preset}٪`}
                </Button>
              ))}
            </div>
            <label className="flex min-w-[140px] items-center gap-2 text-[11px] text-emerald-800">
              <span>{selectedImageWidth}٪</span>
              <input
                type="range"
                min={MIN_ARTICLE_IMAGE_WIDTH}
                max={MAX_ARTICLE_IMAGE_WIDTH}
                step={1}
                value={selectedImageWidth}
                className="h-1.5 flex-1 cursor-pointer accent-emerald-600"
                onChange={(event) => resizeSelectedImage(Number(event.target.value))}
              />
            </label>
          </div>
        ) : null}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => void handleImagePick(event.target.files?.[0])}
        />

        <div ref={editorSurfaceRef} className="relative">
          <div
            ref={editorRef}
            contentEditable={!disabled && !isUploadingImage}
            suppressContentEditableWarning
            dir="rtl"
            data-placeholder={placeholder}
            onInput={emitChange}
            onBlur={emitChange}
            onClick={handleEditorClick}
            onKeyUp={saveSelection}
            onMouseUp={saveSelection}
            className={cn(
              "prose prose-sm max-w-none px-4 py-3 text-right leading-8 text-gray-800 outline-none",
              "[&:empty]:before:pointer-events-none [&:empty]:before:block [&:empty]:before:text-muted-foreground [&:empty]:before:content-[attr(data-placeholder)]",
              "prose-headings:font-bold prose-headings:text-gray-900 prose-blockquote:border-r-4 prose-blockquote:border-emerald-500 prose-blockquote:pr-3 prose-a:text-emerald-700",
              `[&_img.${INLINE_IMAGE_CLASS}]:cursor-pointer [&_img.${INLINE_IMAGE_CLASS}]:max-h-[420px] [&_img.${INLINE_IMAGE_CLASS}]:block`,
              minHeightClassName,
              (disabled || isUploadingImage) && "cursor-not-allowed bg-gray-50 opacity-70",
            )}
          />

          {selectedImage && !disabled ? (
            <ImageResizeHandle
              image={selectedImage}
              containerRef={editorSurfaceRef}
              onResize={(percent) => resizeSelectedImage(percent, false)}
              onResizeEnd={() => emitChange()}
            />
          ) : null}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        مکان‌نما را در متن بگذارید و تصویر را آپلود کنید — همان‌جا در متن دیده می‌شود. روی تصویر کلیک کنید
        تا جایگاه (راست / وسط / چپ)، اندازه، جایگذاری یا فایل آن را تغییر دهید.
      </p>
    </div>
  );
};
