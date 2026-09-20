"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Alignment,
  Autoformat,
  AutoImage,
  AutoLink,
  BlockQuote,
  Bold,
  Bookmark,
  ClassicEditor,
  Code,
  CodeBlock,
  Emoji,
  EmojiPicker,
  Essentials,
  FindAndReplace,
  Font,
  Fullscreen,
  GeneralHtmlSupport,
  Heading,
  Highlight,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  IndentBlock,
  Italic,
  Link,
  LinkImage,
  List,
  ListProperties,
  MediaEmbed,
  Mention,
  PageBreak,
  Paragraph,
  PasteFromOffice,
  PictureEditing,
  RemoveFormat,
  SpecialCharacters,
  SpecialCharactersEssentials,
  Style,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  TableCaption,
  TableCellProperties,
  TableColumnResize,
  TableProperties,
  TableToolbar,
  TextPartLanguage,
  TextTransformation,
  TodoList,
  Underline,
  WordCount,
} from "ckeditor5";
import { Clapperboard } from "lucide-react";
import { toast } from "sonner";

import "ckeditor5/ckeditor5.css";
import "ckeditor5/ckeditor5-content.css";
import "@/features/articles/styles/article-content.css";

import { Button } from "@/components/ui/button";
import {
  AdminArticleVideoPicker,
  type ArticleVideoPickerItem,
} from "@/features/admin/components/admin-article-video-picker.view";
import {
  buildArticleInlineVideoHtml,
  normalizeArticleStoragePath,
  normalizeArticleVideoMarkersForStorage,
  prepareArticleBodyForStorage,
  resolveArticleBodyHtml,
} from "@/features/articles/utils/article-body-html.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { api, apiForm, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const BODY_IMAGE_DELETE_DELAY_MS = 4000;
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

type CKFileLoader = {
  file: Promise<File>;
  uploadTotal?: number;
  uploaded?: number;
};

const normalizeImagePath = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) return "";

  try {
    return normalizeArticleStoragePath(new URL(trimmed).pathname);
  } catch {
    return normalizeArticleStoragePath(trimmed);
  }
};

const imagePathsFromHtml = (html: string) => {
  if (typeof window === "undefined" || !html) return new Set<string>();

  const document = new DOMParser().parseFromString(html, "text/html");
  const paths = new Set<string>();
  document.querySelectorAll("img").forEach((image) => {
    if (image.hasAttribute("data-video-poster")) return;
    const path = normalizeImagePath(image.dataset.storagePath || image.getAttribute("src") || "");
    if (path.startsWith("public/articles/")) paths.add(path);
  });
  return paths;
};

const deleteUnreferencedBodyImage = async (path: string) => {
  try {
    const response = await api.delete<DeleteImageResponse>("/admin/articles/body-image", {
      body: { path },
    });
    if (response.status !== "success") {
      throw new Error(response.message || "حذف تصویر ناموفق بود.");
    }
  } catch (error) {
    // Image may still be referenced in DB or re-inserted during concurrent uploads.
    if (error instanceof ApiError && error.status === 409) return;
    throw error;
  }
};

class ArticleUploadAdapter {
  private abortController = new AbortController();

  constructor(
    private readonly loader: CKFileLoader,
    private readonly onUploaded: (path: string, displayUrl: string) => void,
    private readonly onUploadActivityChange: (active: boolean) => void,
  ) {}

  async upload(): Promise<{ default: string }> {
    this.onUploadActivityChange(true);
    try {
      const file = await this.loader.file;
      if (!file) {
        throw new Error("فایل تصویر در دسترس نیست.");
      }

      const formData = new FormData();
      formData.append("image", file);
      this.loader.uploadTotal = file.size;

      const response = await apiForm.post<UploadImageResponse>("/admin/articles/upload-body-image", {
        body: formData,
        signal: this.abortController.signal,
      });
      if (response.status !== "success" || !response.data?.path) {
        throw new Error(response.message || "آپلود تصویر ناموفق بود.");
      }

      const path = normalizeArticleStoragePath(response.data.path);
      const displayUrl = resolveStorageUrl(path) || response.data.url || path;
      this.loader.uploaded = file.size;
      this.onUploaded(path, displayUrl);
      return { default: displayUrl };
    } finally {
      this.onUploadActivityChange(false);
    }
  }

  abort() {
    this.abortController.abort();
  }
}

const EDITOR_PLUGINS = [
  Alignment,
  Autoformat,
  AutoImage,
  AutoLink,
  BlockQuote,
  Bold,
  Bookmark,
  Code,
  CodeBlock,
  Emoji,
  EmojiPicker,
  Essentials,
  FindAndReplace,
  Font,
  Fullscreen,
  GeneralHtmlSupport,
  Heading,
  Highlight,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  IndentBlock,
  Italic,
  Link,
  LinkImage,
  List,
  ListProperties,
  MediaEmbed,
  Mention,
  PageBreak,
  Paragraph,
  PasteFromOffice,
  PictureEditing,
  RemoveFormat,
  SpecialCharacters,
  SpecialCharactersEssentials,
  Style,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  TableCaption,
  TableCellProperties,
  TableColumnResize,
  TableProperties,
  TableToolbar,
  TextPartLanguage,
  TextTransformation,
  TodoList,
  Underline,
  WordCount,
] as const;

const TOOLBAR_ITEMS = [
  "undo",
  "redo",
  "|",
  "heading",
  "style",
  "|",
  "bold",
  "italic",
  "underline",
  "strikethrough",
  "subscript",
  "superscript",
  "|",
  "imageStyle:alignLeft",
  "imageStyle:alignCenter",
  "imageStyle:alignRight",
  "resizeImage",
  "|",
  "fontSize",
  "fontFamily",
  "fontColor",
  "fontBackgroundColor",
  "highlight",
  "|",
  "alignment",
  "outdent",
  "indent",
  "|",
  "link",
  "bookmark",
  "blockQuote",
  "code",
  "codeBlock",
  "emoji",
  "|",
  "bulletedList",
  "numberedList",
  "todoList",
  "|",
  "imageUpload",
  "insertImage",
  "insertTable",
  "mediaEmbed",
  "horizontalLine",
  "pageBreak",
  "|",
  "findAndReplace",
  "specialCharacters",
  "textPartLanguage",
  "|",
  "removeFormat",
  "fullscreen",
] as const;

export const AdminRichTextEditor = ({
  value,
  onChange,
  placeholder = "متن مقاله را اینجا بنویسید…",
  disabled = false,
  minHeightClassName = "min-h-[280px]",
}: AdminRichTextEditorProps) => {
  const editorRef = useRef<ClassicEditor | null>(null);
  const lastEmittedValueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const uploadedThisSessionRef = useRef(new Set<string>());
  const visibleImagePathsRef = useRef(new Set<string>());
  const activeUploadsRef = useRef(0);
  const deletionTimersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const syncImageLifecycleRef = useRef<(html: string) => void>(() => {});
  /**
   * CKEditor React calls `editor.data.set()` whenever the `data` prop changes and
   * differs from `editor.getData()`. We store a storage-normalized value in the
   * parent, then resolve it for display — those two strings never match the live
   * editor HTML, so a changing `data` prop resets the editor mid-upload and
   * crashes with "Cannot read properties of undefined". Keep `data` stable after mount.
   */
  const initialDataRef = useRef(
    resolveArticleBodyHtml(normalizeArticleVideoMarkersForStorage(value || "")),
  );
  const [stats, setStats] = useState({ characters: 0, words: 0 });
  const [videoPickerOpen, setVideoPickerOpen] = useState(false);

  onChangeRef.current = onChange;

  const cancelPendingDeletion = useCallback((path: string) => {
    const timer = deletionTimersRef.current.get(path);
    if (timer) clearTimeout(timer);
    deletionTimersRef.current.delete(path);
  }, []);

  const trackUploadedImage = useCallback(
    (path: string) => {
      uploadedThisSessionRef.current.add(path);
      visibleImagePathsRef.current.add(path);
      cancelPendingDeletion(path);
    },
    [cancelPendingDeletion],
  );

  const setUploadActivity = useCallback((active: boolean) => {
    activeUploadsRef.current = Math.max(0, activeUploadsRef.current + (active ? 1 : -1));
    if (!active && activeUploadsRef.current === 0) {
      const editor = editorRef.current;
      if (editor) syncImageLifecycleRef.current(editor.getData());
    }
  }, []);

  const scheduleUploadedImageDeletion = useCallback((path: string) => {
    cancelPendingDeletion(path);
    const timer = setTimeout(() => {
      deletionTimersRef.current.delete(path);
      if (activeUploadsRef.current > 0) return;
      if (visibleImagePathsRef.current.has(path)) return;
      uploadedThisSessionRef.current.delete(path);
      void deleteUnreferencedBodyImage(path).catch((error) => {
        toast.error(error instanceof Error ? error.message : "حذف تصویر از سرور ناموفق بود.");
      });
    }, BODY_IMAGE_DELETE_DELAY_MS);
    deletionTimersRef.current.set(path, timer);
  }, [cancelPendingDeletion]);

  const syncImageLifecycle = useCallback((html: string) => {
    const nextPaths = imagePathsFromHtml(html);
    nextPaths.forEach((path) => {
      cancelPendingDeletion(path);
      visibleImagePathsRef.current.add(path);
    });

    // CKEditor can briefly drop earlier images from HTML while another upload is in flight.
    if (activeUploadsRef.current > 0) return;

    visibleImagePathsRef.current.forEach((path) => {
      if (!nextPaths.has(path) && uploadedThisSessionRef.current.has(path)) {
        scheduleUploadedImageDeletion(path);
      }
    });

    visibleImagePathsRef.current = new Set([...visibleImagePathsRef.current, ...nextPaths]);
  }, [cancelPendingDeletion, scheduleUploadedImageDeletion]);

  syncImageLifecycleRef.current = syncImageLifecycle;

  const emitEditorHtmlRef = useRef<(editor: ClassicEditor) => void>(() => {});
  emitEditorHtmlRef.current = (editor: ClassicEditor) => {
    const html = editor.getData();
    syncImageLifecycle(html);
    const storedValue = prepareArticleBodyForStorage(html);
    lastEmittedValueRef.current = storedValue;
    onChangeRef.current(storedValue);

    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    setStats({
      characters: text.length,
      words: text ? text.split(/\s+/).length : 0,
    });
  };

  const insertVideoAtCursor = useCallback((video: ArticleVideoPickerItem) => {
    const editor = editorRef.current;
    if (!editor) {
      toast.error("ویرایشگر آماده نیست.");
      return;
    }

    const html = buildArticleInlineVideoHtml({
      publicId: video.publicId,
      thumbnailUrl: video.thumbnailUrl,
      title: video.title,
      mp4Url: video.mp4Url,
      playerUrl: video.playerUrl,
      width: 100,
      align: "center",
    });

    editor.model.change(() => {
      const viewFragment = editor.data.processor.toView(html);
      const modelFragment = editor.data.toModel(viewFragment);
      editor.model.insertContent(modelFragment);
    });

    emitEditorHtmlRef.current(editor);
    editor.editing.view.focus();
    toast.success("ویدیو به متن مقاله اضافه شد.");
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || value === lastEmittedValueRef.current) return;
    // External value change only (e.g. article record hydrated) — never echo our own onChange.
    const resolved = resolveArticleBodyHtml(normalizeArticleVideoMarkersForStorage(value || ""));
    editor.setData(resolved);
    visibleImagePathsRef.current = imagePathsFromHtml(resolved);
    lastEmittedValueRef.current = value;
  }, [value]);

  useEffect(
    () => () => {
      deletionTimersRef.current.forEach(clearTimeout);
      deletionTimersRef.current.clear();
    },
    [],
  );

  const editorConfig = useMemo(
    () => ({
      licenseKey: "GPL",
      language: {
        ui: "fa",
        content: "fa",
        textPartLanguage: [
          { title: "فارسی", languageCode: "fa" },
          { title: "English", languageCode: "en" },
          { title: "العربية", languageCode: "ar" },
        ],
      },
      plugins: [...EDITOR_PLUGINS],
      toolbar: {
        items: [...TOOLBAR_ITEMS],
        shouldNotGroupWhenFull: true,
      },
      placeholder,
      style: {
        definitions: [
          { name: "عنوان برجسته", element: "h2", classes: ["article-featured-heading"] },
          { name: "متن راهنما", element: "p", classes: ["article-lead"] },
          { name: "کادر نکته", element: "p", classes: ["article-note"] },
        ],
      },
      heading: {
        options: [
          { model: "paragraph", title: "پاراگراف", class: "ck-heading_paragraph" },
          { model: "heading1", view: "h1", title: "عنوان ۱", class: "ck-heading_heading1" },
          { model: "heading2", view: "h2", title: "عنوان ۲", class: "ck-heading_heading2" },
          { model: "heading3", view: "h3", title: "عنوان ۳", class: "ck-heading_heading3" },
          { model: "heading4", view: "h4", title: "عنوان ۴", class: "ck-heading_heading4" },
        ],
      },
      fontSize: {
        options: [10, 12, 13, 14, "default", 18, 22, 28, 36],
        supportAllValues: true,
      },
      fontFamily: {
        options: [
          "default",
          "B Nazanin",
          "Tahoma",
          "Arial",
        ],
        supportAllValues: true,
      },
      image: {
        toolbar: [
          "toggleImageCaption",
          "imageTextAlternative",
          "|",
          "resizeImage",
          "|",
          "imageStyle:alignLeft",
          "imageStyle:alignCenter",
          "imageStyle:alignRight",
          "|",
          "linkImage",
        ],
        resizeOptions: [
          { name: "resizeImage:original", label: "اندازه اصلی", value: null },
          { name: "resizeImage:25", label: "۲۵٪", value: "25" },
          { name: "resizeImage:50", label: "۵۰٪", value: "50" },
          { name: "resizeImage:75", label: "۷۵٪", value: "75" },
          { name: "resizeImage:100", label: "تمام عرض", value: "100" },
        ],
      },
      table: {
        contentToolbar: [
          "tableColumn",
          "tableRow",
          "mergeTableCells",
          "toggleTableCaption",
          "tableProperties",
          "tableCellProperties",
        ],
      },
      list: {
        properties: { styles: true, startIndex: true, reversed: true },
      },
      link: {
        addTargetToExternalLinks: true,
        defaultProtocol: "https://",
      },
      mediaEmbed: {
        previewsInData: true,
      },
      htmlSupport: {
        allow: [
          {
            name: /^(a|div|span|section|p|h[1-6]|figure|figcaption|img|table|thead|tbody|tfoot|tr|th|td|ul|ol|li|blockquote|pre|code|mark|hr|iframe|oembed|video|source)$/,
            attributes: [
              "id",
              "title",
              "dir",
              "lang",
              "src",
              "href",
              "target",
              "rel",
              "width",
              "height",
              "alt",
              "contenteditable",
              "controls",
              "playsinline",
              "preload",
              "poster",
              "controlslist",
              "allow",
              "allowfullscreen",
              "loading",
              "role",
              "aria-label",
              /^data-/,
            ],
            classes: true,
            styles: true,
          },
        ],
        disallow: [
          { name: /^(script|style|object|embed)$/ },
          { name: /.*/, attributes: [/^on/i] },
        ],
      },
    }),
    [placeholder],
  );

  return (
    <div
      className={cn(
        "admin-article-editor space-y-2",
        minHeightClassName.includes("480") && "admin-article-editor--tall",
      )}
      dir="rtl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-gray-900">متن مقاله</label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          className="gap-1.5"
          onClick={() => setVideoPickerOpen(true)}
        >
          <Clapperboard className="size-3.5" />
          درج ویدیو
        </Button>
      </div>

      <AdminArticleVideoPicker
        open={videoPickerOpen}
        onOpenChange={setVideoPickerOpen}
        onSelect={insertVideoAtCursor}
      />

      <div className={cn(disabled && "pointer-events-none opacity-65")}>
        <CKEditor
          editor={ClassicEditor}
          disabled={disabled}
          data={initialDataRef.current}
          config={editorConfig as never}
          onReady={(editor) => {
            editorRef.current = editor;
            const initialHtml = editor.getData();
            visibleImagePathsRef.current = imagePathsFromHtml(initialHtml);
            const text = initialHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
            setStats({
              characters: text.length,
              words: text ? text.split(/\s+/).length : 0,
            });

            const recentUploadByUrl = new Map<string, string>();
            const fileRepository = editor.plugins.get("FileRepository") as unknown as {
              createUploadAdapter: (loader: CKFileLoader) => ArticleUploadAdapter;
            };
            fileRepository.createUploadAdapter = (loader) =>
              new ArticleUploadAdapter(
                loader,
                (path, displayUrl) => {
                  trackUploadedImage(path);
                  recentUploadByUrl.set(displayUrl, path);
                },
                setUploadActivity,
              );

            try {
              const imageUploadEditing = editor.plugins.get("ImageUploadEditing") as {
                on: (event: string, callback: (...args: unknown[]) => void) => void;
              };
              imageUploadEditing.on("uploadComplete", (_evt, payload) => {
                const data = payload as {
                  data?: { default?: string };
                  imageElement?: {
                    getAttribute: (name: string) => unknown;
                    root?: { rootName?: string };
                  };
                };
                const displayUrl = data.data?.default ?? "";
                const path =
                  recentUploadByUrl.get(displayUrl) || normalizeImagePath(displayUrl);
                if (!path.startsWith("public/articles/") || !data.imageElement) return;
                if (data.imageElement.root?.rootName === "$graveyard") return;

                try {
                  editor.model.change((writer) => {
                    const imageElement = data.imageElement;
                    if (!imageElement || imageElement.root?.rootName === "$graveyard") return;

                    const current = imageElement.getAttribute("htmlAttributes");
                    const attributes =
                      typeof current === "object" &&
                      current &&
                      "attributes" in current &&
                      typeof (current as { attributes?: unknown }).attributes === "object"
                        ? {
                            ...((current as { attributes: Record<string, string> }).attributes ?? {}),
                          }
                        : {};
                    attributes["data-storage-path"] = path;
                    writer.setAttribute(
                      "htmlAttributes",
                      { attributes },
                      imageElement as never,
                    );
                  });
                  trackUploadedImage(path);
                } catch {
                  // Storage path is still recovered on save via prepareArticleBodyForStorage.
                  trackUploadedImage(path);
                }
              });
            } catch {
              // ImageUploadEditing may be unavailable in some builds; storage path
              // is still normalized on save via prepareArticleBodyForStorage.
            }
          }}
          onChange={(_, editor) => {
            emitEditorHtmlRef.current(editor);
          }}
          onAfterDestroy={() => {
            editorRef.current = null;
          }}
        />
      </div>
      <div className="flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
        <p>نوار ابزار هنگام پیمایش بالای ویرایشگر ثابت می‌ماند. از «درج ویدیو» برای افزودن ویدیوی کتابخانه استفاده کنید.</p>
        <p className="shrink-0">
          {stats.words.toLocaleString("fa-IR")} واژه · {stats.characters.toLocaleString("fa-IR")} نویسه
        </p>
      </div>
    </div>
  );
};
