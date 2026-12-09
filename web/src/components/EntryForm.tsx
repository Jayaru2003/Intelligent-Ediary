import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Bookmark,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  LoaderCircle,
  Lock,
  Plus,
  Send,
  Smile,
  Sparkles,
  Underline,
  UploadCloud,
  X,
} from "lucide-react";

import { getErrorMessage } from "../api/client";
import type { DiaryEntry, EntryCreate, EntryUpdate } from "../types";
import { WriteStoryIllustration } from "./Illustrations";
import { FieldError } from "./Primitives";

export const DIARY_MOOD_OPTIONS = [
  { id: "Happy", label: "Happy", emoji: "😊" },
  { id: "Calm", label: "Calm", emoji: "😌" },
  { id: "Excited", label: "Excited", emoji: "🤩" },
  { id: "Stressed", label: "Stressed", emoji: "😟" },
  { id: "Sad", label: "Sad", emoji: "😢" },
  { id: "Angry", label: "Angry", emoji: "😠" },
] as const;

const QUICK_EMOJIS = ["😄", "😊", "🥰", "✨", "🌿", "💜", "🙏", "📝", "🌟", "☕"];
const SUGGESTED_TAGS = ["productivity", "family", "study", "gratitude", "wellness"];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function sanitizeHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function plainTextToHtml(text: string): string {
  if (!text.trim()) return "";
  return text
    .split(/\r?\n/)
    .map((line) => (line ? `<p>${escapeHtml(line)}</p>` : "<p><br></p>"))
    .join("");
}

function readEditorPlainText(el: HTMLDivElement): string {
  const raw =
    typeof el.innerText === "string" && el.innerText.length > 0
      ? el.innerText
      : (el.textContent ?? "");
  return raw.replace(/\u00a0/g, " ").trim();
}

export function EntryForm({
  entry,
  saving,
  onSave,
  onCancel,
  onMoodPreviewChange,
}: {
  entry?: DiaryEntry;
  saving?: boolean;
  onSave: (payload: EntryCreate | EntryUpdate) => Promise<void>;
  onCancel?: () => void;
  onMoodPreviewChange?: (mood: string | null) => void;
}) {
  const [title, setTitle] = useState(entry?.title ?? "");
  const [content, setContent] = useState(entry?.content ?? "");
  const [contentHtml, setContentHtml] = useState(entry?.content_html ?? "");
  const [selectedMood, setSelectedMood] = useState<string | null>(entry?.mood ?? null);
  const [tags, setTags] = useState<string[]>(entry?.tags ?? []);
  const [addingTag, setAddingTag] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [photoData, setPhotoData] = useState<string | null>(entry?.photo_data ?? null);
  const [photoError, setPhotoError] = useState("");
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isPrivate, setIsPrivate] = useState<boolean>(entry?.is_private ?? true);
  const [error, setError] = useState("");
  const [savingMode, setSavingMode] = useState<"entry" | "draft" | null>(null);

  const [showMoodTip, setShowMoodTip] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [blockStyle, setBlockStyle] = useState("p");
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    ul: false,
    ol: false,
  });

  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (entry?.content_html) {
      el.innerHTML = sanitizeHtml(entry.content_html);
    } else if (entry?.content) {
      el.innerHTML = plainTextToHtml(entry.content);
    } else {
      el.innerHTML = "";
    }
  }, [entry?.id, entry?.content, entry?.content_html]);

  useEffect(() => {
    if (addingTag) {
      tagInputRef.current?.focus();
    }
  }, [addingTag]);

  function syncFromEditor() {
    const el = editorRef.current;
    if (!el) return;
    setContent(readEditorPlainText(el));
    const html = el.innerHTML;
    setContentHtml(html === "<br>" ? "" : sanitizeHtml(html));
    refreshActiveFormats();
  }

  function refreshActiveFormats() {
    try {
      if (typeof document.queryCommandState !== "function") return;
      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
      });
    } catch {
      // Ignore in environments without command state support
    }
  }

  function runFormat(command: string, value?: string) {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      if (typeof document.execCommand === "function") {
        document.execCommand(command, false, value);
      }
    } catch {
      // Ignore unsupported execCommand in test environments
    }
    syncFromEditor();
  }

  function handleBlockStyleChange(tag: string) {
    setBlockStyle(tag);
    runFormat("formatBlock", `<${tag}>`);
  }

  function insertEmoji(emoji: string) {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    let inserted = false;
    try {
      if (typeof document.execCommand === "function") {
        inserted = document.execCommand("insertText", false, emoji);
      }
    } catch {
      inserted = false;
    }
    if (!inserted) {
      el.textContent = `${el.textContent ?? ""}${emoji}`;
    }
    syncFromEditor();
    setShowEmojiPicker(false);
  }

  function insertLink() {
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      setShowLinkInput(false);
      return;
    }
    const safeUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    runFormat("createLink", safeUrl);
    setLinkUrl("");
    setShowLinkInput(false);
  }

  function handleMoodSelect(moodId: string) {
    const next = selectedMood === moodId ? null : moodId;
    setSelectedMood(next);
    onMoodPreviewChange?.(next);
  }

  function addTag(raw: string) {
    const normalized = raw.trim().replace(/^#+/, "").slice(0, 32);
    if (!normalized) return;
    const exists = tags.some((t) => t.toLowerCase() === normalized.toLowerCase());
    if (!exists && tags.length < 20) {
      setTags((prev) => [...prev, normalized]);
    }
    setTagInput("");
  }

  function removeTag(tagToRemove: string) {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  }

  function processPhotoFile(file: File | undefined) {
    if (!file) return;
    setPhotoError("");
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setPhotoError("Please choose a JPG, PNG, GIF, or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Image must be 5MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoData(reader.result);
      }
    };
    reader.onerror = () => {
      setPhotoError("Could not read that image file. Please try another.");
    };
    reader.readAsDataURL(file);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    processPhotoFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDraggingPhoto(false);
    processPhotoFile(event.dataTransfer.files?.[0]);
  }

  async function submitWithMode(asDraft: boolean) {
    const el = editorRef.current;
    const currentPlain = el ? readEditorPlainText(el) : content.trim();
    const currentHtml = el && el.innerHTML !== "<br>" ? sanitizeHtml(el.innerHTML) : contentHtml;
    const trimmedTitle = title.trim();

    if (!asDraft && !currentPlain) {
      setError("Add a few words before saving your entry.");
      return;
    }
    if (asDraft && !currentPlain && !trimmedTitle) {
      setError("Add a title or a few words before saving a draft.");
      return;
    }

    setError("");
    setSavingMode(asDraft ? "draft" : "entry");

    const fields = {
      title: trimmedTitle,
      content: currentPlain || trimmedTitle,
      content_html: currentHtml || null,
      mood: selectedMood,
      tags,
      photo_data: photoData,
      is_private: isPrivate,
      is_draft: asDraft,
    };

    try {
      if (entry) {
        await onSave(fields);
      } else {
        await onSave({ ...fields, id: crypto.randomUUID() });
      }
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setSavingMode(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitWithMode(false);
  }

  return (
    <form onSubmit={handleSubmit} className="entry-studio-form">
      {/* Title */}
      <div className="entry-field-group">
        <label htmlFor="entry-title" className="entry-field-label">
          Title
        </label>
        <div className="entry-title-input-wrap">
          <Sparkles size={17} className="entry-title-spark" aria-hidden="true" />
          <input
            id="entry-title"
            name="entry-title"
            type="text"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="A Productive and Happy Day"
            className="entry-title-input"
          />
        </div>
      </div>

      {/* Your Entry + Side Illustration */}
      <div className="entry-field-group">
        <label id="entry-content-label" htmlFor="entry-content" className="entry-field-label">
          Your Entry
        </label>

        <div className="entry-editor-row">
          <div className="entry-editor-box">
            {/* Formatting Toolbar */}
            <div className="entry-toolbar" role="toolbar" aria-label="Text formatting">
              <div className="entry-toolbar-group">
                <button
                  type="button"
                  aria-label="Bold"
                  aria-pressed={activeFormats.bold}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormat("bold")}
                  className={`toolbar-btn ${activeFormats.bold ? "active" : ""}`}
                >
                  <Bold size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Italic"
                  aria-pressed={activeFormats.italic}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormat("italic")}
                  className={`toolbar-btn ${activeFormats.italic ? "active" : ""}`}
                >
                  <Italic size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Underline"
                  aria-pressed={activeFormats.underline}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormat("underline")}
                  className={`toolbar-btn ${activeFormats.underline ? "active" : ""}`}
                >
                  <Underline size={15} />
                </button>
              </div>

              <span className="toolbar-divider" aria-hidden="true" />

              <div className="entry-toolbar-group">
                <button
                  type="button"
                  aria-label="Bulleted list"
                  aria-pressed={activeFormats.ul}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormat("insertUnorderedList")}
                  className={`toolbar-btn ${activeFormats.ul ? "active" : ""}`}
                >
                  <List size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Numbered list"
                  aria-pressed={activeFormats.ol}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormat("insertOrderedList")}
                  className={`toolbar-btn ${activeFormats.ol ? "active" : ""}`}
                >
                  <ListOrdered size={15} />
                </button>
              </div>

              <span className="toolbar-divider" aria-hidden="true" />

              <div className="entry-toolbar-group">
                <button
                  type="button"
                  aria-label="Align left"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormat("justifyLeft")}
                  className="toolbar-btn"
                >
                  <AlignLeft size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Align center"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormat("justifyCenter")}
                  className="toolbar-btn"
                >
                  <AlignCenter size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Align right"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormat("justifyRight")}
                  className="toolbar-btn"
                >
                  <AlignRight size={15} />
                </button>
              </div>

              <span className="toolbar-divider" aria-hidden="true" />

              <div className="entry-toolbar-group relative">
                <button
                  type="button"
                  aria-label="Insert link"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setShowLinkInput((v) => !v);
                    setShowEmojiPicker(false);
                  }}
                  className={`toolbar-btn ${showLinkInput ? "active" : ""}`}
                >
                  <Link2 size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Attach photo"
                  onClick={() => fileInputRef.current?.click()}
                  className="toolbar-btn"
                >
                  <ImageIcon size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Insert emoji"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setShowEmojiPicker((v) => !v);
                    setShowLinkInput(false);
                  }}
                  className={`toolbar-btn ${showEmojiPicker ? "active" : ""}`}
                >
                  <Smile size={15} />
                </button>

                {showEmojiPicker && (
                  <div className="toolbar-popover emoji-popover" role="dialog" aria-label="Emoji picker">
                    {QUICK_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => insertEmoji(em)}
                        className="emoji-pick-btn"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                {showLinkInput && (
                  <div className="toolbar-popover link-popover" role="dialog" aria-label="Insert link">
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          insertLink();
                        }
                      }}
                      placeholder="https://example.com"
                      aria-label="Link URL"
                    />
                    <button type="button" onClick={insertLink} className="link-apply-btn">
                      Add
                    </button>
                  </div>
                )}
              </div>

              <select
                aria-label="Text style"
                value={blockStyle}
                onChange={(e) => handleBlockStyleChange(e.target.value)}
                className="toolbar-select"
              >
                <option value="p">Normal</option>
                <option value="h1">Heading 1</option>
                <option value="h2">Heading 2</option>
                <option value="blockquote">Quote</option>
              </select>
            </div>

            {/* ContentEditable Area */}
            <div
              id="entry-content"
              ref={editorRef}
              role="textbox"
              aria-multiline="true"
              aria-labelledby="entry-content-label"
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Today was an amazing day! Write down your thoughts, feelings and experiences..."
              onInput={syncFromEditor}
              onKeyUp={refreshActiveFormats}
              onMouseUp={refreshActiveFormats}
              className="entry-rich-editor"
            />
          </div>

          <WriteStoryIllustration className="entry-side-art" />
        </div>
      </div>

      {/* Middle Row: Select Mood + Add Tags */}
      <div className="entry-options-grid">
        {/* Select Mood */}
        <section className="entry-option-card" aria-label="Select Mood">
          <div className="entry-option-header">
            <h3>Select Mood</h3>
            <div className="relative">
              <button
                type="button"
                aria-label="Mood selection help"
                onClick={() => setShowMoodTip((v) => !v)}
                className="mood-help-btn"
              >
                <HelpCircle size={15} />
              </button>
              {showMoodTip && (
                <div className="mood-help-tooltip" role="tooltip">
                  Choose the feeling that best reflects this entry. It also updates your mood trend.
                </div>
              )}
            </div>
          </div>

          <div className="mood-tiles-grid" role="group" aria-label="Mood choices">
            {DIARY_MOOD_OPTIONS.map((m) => {
              const active = selectedMood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleMoodSelect(m.id)}
                  className={`mood-tile-btn ${active ? "selected" : ""}`}
                >
                  <span className="mood-tile-emoji" aria-hidden="true">
                    {m.emoji}
                  </span>
                  <span className="mood-tile-label">{m.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Add Tags */}
        <section className="entry-option-card" aria-label="Add Tags">
          <div className="entry-option-header">
            <h3>
              Add Tags <span className="optional-label">(Optional)</span>
            </h3>
          </div>

          <div className="entry-tags-wrap">
            {tags.map((tag) => (
              <span key={tag} className="entry-tag-pill">
                <span>{tag}</span>
                <button
                  type="button"
                  aria-label={`Remove tag ${tag}`}
                  onClick={() => removeTag(tag)}
                  className="entry-tag-remove"
                >
                  <X size={12} />
                </button>
              </span>
            ))}

            {addingTag ? (
              <div className="entry-tag-input-inline">
                <input
                  ref={tagInputRef}
                  type="text"
                  value={tagInput}
                  maxLength={32}
                  aria-label="New tag name"
                  placeholder="Type tag & Enter"
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addTag(tagInput);
                    } else if (e.key === "Escape") {
                      setAddingTag(false);
                      setTagInput("");
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => addTag(tagInput)}
                  className="entry-tag-confirm"
                >
                  Add
                </button>
                <button
                  type="button"
                  aria-label="Close tag input"
                  onClick={() => {
                    setAddingTag(false);
                    setTagInput("");
                  }}
                  className="entry-tag-cancel"
                >
                  <X size={13} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAddingTag(true)}
                className="entry-add-tag-btn"
              >
                <Plus size={14} /> Add Tag
              </button>
            )}
          </div>

          {addingTag && (
            <div className="entry-tag-suggestions">
              {SUGGESTED_TAGS.filter(
                (s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()),
              ).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addTag(s)}
                  className="tag-suggestion-chip"
                >
                  + {s}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Row: Add a Photo + Entry Privacy */}
      <div className="entry-options-grid">
        {/* Add a Photo */}
        <section className="entry-option-card" aria-label="Add a Photo">
          <div className="entry-option-header">
            <h3>
              Add a Photo <span className="optional-label">(Optional)</span>
            </h3>
          </div>

          <div className={`photo-upload-layout ${photoData ? "has-preview" : ""}`}>
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload photo"
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingPhoto(true);
              }}
              onDragLeave={() => setIsDraggingPhoto(false)}
              onDrop={handleDrop}
              className={`photo-dropzone ${isDraggingPhoto ? "dragging" : ""}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                aria-label="Choose photo file"
                onChange={handleFileChange}
                className="sr-only"
              />
              <span className="photo-cloud-badge" aria-hidden="true">
                <UploadCloud size={20} />
              </span>
              <span className="photo-drop-title">Click to upload or drag and drop</span>
              <span className="photo-drop-hint">JPG, PNG (Max 5MB)</span>
            </div>

            {photoData && (
              <div className="photo-preview-box">
                <img src={photoData} alt="Diary attachment preview" />
                <button
                  type="button"
                  aria-label="Remove attached photo"
                  onClick={() => setPhotoData(null)}
                  className="photo-remove-btn"
                >
                  <X size={13} />
                </button>
              </div>
            )}
          </div>
          {photoError && <FieldError>{photoError}</FieldError>}
        </section>

        {/* Entry Privacy */}
        <section className="entry-option-card entry-privacy-card" aria-label="Entry Privacy">
          <div className="entry-option-header">
            <span className="privacy-title-row">
              {isPrivate ? (
                <Lock size={15} className="text-[var(--ed-accent)]" />
              ) : (
                <Globe size={15} className="text-emerald-600" />
              )}
              <h3>Entry Privacy</h3>
            </span>
          </div>

          <div className="privacy-switch-row">
            <button
              type="button"
              role="switch"
              aria-checked={isPrivate}
              aria-label="Toggle entry privacy"
              onClick={() => setIsPrivate((prev) => !prev)}
              className={`privacy-switch ${isPrivate ? "private" : "public"}`}
            >
              <span className="privacy-switch-thumb" />
            </button>
            <span className="privacy-state-label">{isPrivate ? "Private" : "Shared"}</span>
          </div>

          <p className="privacy-helper-text">
            {isPrivate
              ? "Only you can see this entry"
              : "Visible when sharing reflections"}
          </p>
        </section>
      </div>

      {error && <FieldError>{error}</FieldError>}

      {/* Action Footer */}
      <div className="entry-form-footer">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => void submitWithMode(true)}
            className="entry-draft-btn"
          >
            {saving && savingMode === "draft" ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Bookmark size={16} />
            )}
            Save Draft
          </button>

          {entry && onCancel && (
            <button type="button" onClick={onCancel} className="entry-cancel-btn">
              <X size={15} /> Cancel edit
            </button>
          )}
        </div>

        <button type="submit" disabled={saving} className="entry-save-primary-btn">
          {saving && savingMode !== "draft" ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Sparkles size={16} />
          )}
          <span>{entry && !entry.is_draft ? "Update Entry" : "Save Entry"}</span>
          <Send size={15} className="ml-0.5" />
        </button>
      </div>
    </form>
  );
}
