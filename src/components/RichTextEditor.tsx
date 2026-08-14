"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#241B3D", "#E75C8D", "#E0A800", "#3FAE83", "#3B6FE0"];
const FONT_SIZES: [string, string][] = [
  ["1", "매우 작게"],
  ["2", "작게"],
  ["3", "보통"],
  ["4", "크게"],
  ["5", "더 크게"],
  ["6", "아주 크게"],
  ["7", "제목만하게"],
];
const FONT_FAMILIES = [
  "Noto Sans KR, sans-serif",
  "Georgia, serif",
  "Courier New, monospace",
  "var(--font-jua), sans-serif",
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "여기에 D&D 모험의 생생한 기록을 작성하세요.",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const lastValue = useRef<string>(value);

  // Keep the contentEditable in sync if the value is replaced from the
  // outside (e.g. loading an existing post into the editor).
  useEffect(() => {
    if (editorRef.current && value !== lastValue.current) {
      editorRef.current.innerHTML = value || "";
      lastValue.current = value;
    }
  }, [value]);

  function emitChange() {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastValue.current = html;
    onChange(html);
  }

  function exec(command: string, arg?: string) {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emitChange();
  }

  async function handleImageFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    editorRef.current?.focus();
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const dataUrl = await readFileAsDataUrl(file);
        document.execCommand("insertImage", false, dataUrl);
      } catch {
        // ignore individual file failures
      }
    }
    emitChange();
  }

  function insertLink() {
    const url = window.prompt("연결할 링크 주소를 입력하세요 (https://...)");
    if (!url) return;
    exec("createLink", url);
  }

  function insertVideo() {
    const url = window.prompt("유튜브 등 영상 링크 주소를 입력하세요");
    if (!url) return;
    const embed = toEmbedUrl(url);
    editorRef.current?.focus();
    document.execCommand(
      "insertHTML",
      false,
      `<div class="my-3" contenteditable="false"><iframe src="${embed}" class="aspect-video w-full rounded-md border-2 border-ink" allowfullscreen></iframe></div><p><br/></p>`
    );
    emitChange();
  }

  function insertDivider() {
    exec(
      "insertHTML",
      '<hr class="pixel-divider" /><p><br/></p>'
    );
  }

  return (
    <div className="pixel-panel overflow-hidden">
      <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-ink bg-lilac/40 p-2">
        <button type="button" className="pixel-btn-sm font-bold" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("bold")}>
          B
        </button>
        <button type="button" className="pixel-btn-sm italic" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("italic")}>
          I
        </button>
        <button type="button" className="pixel-btn-sm underline" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("underline")}>
          U
        </button>

        <span className="mx-1 h-5 w-px bg-ink/30" />

        {COLORS.map((color) => (
          <button
            key={color}
            type="button"
            title="글자 색"
            className="h-6 w-6 rounded-full border-2 border-ink"
            style={{ backgroundColor: color }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec("foreColor", color)}
          />
        ))}

        <span className="mx-1 hidden h-5 w-px bg-ink/30 sm:block" />

        <select
          className="pixel-btn-sm hidden sm:inline-flex"
          defaultValue="3"
          onMouseDown={(e) => e.stopPropagation()}
          onChange={(e) => exec("fontSize", e.target.value)}
        >
          {FONT_SIZES.map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>

        <select
          className="pixel-btn-sm hidden sm:inline-flex"
          defaultValue={FONT_FAMILIES[0]}
          onMouseDown={(e) => e.stopPropagation()}
          onChange={(e) => exec("fontName", e.target.value)}
        >
          <option value={FONT_FAMILIES[0]}>본문 서체</option>
          <option value={FONT_FAMILIES[1]}>세리프 서체</option>
          <option value={FONT_FAMILIES[2]}>타자기 서체</option>
          <option value={FONT_FAMILIES[3]}>픽셀 제목 서체</option>
        </select>

        <span className="mx-1 hidden h-5 w-px bg-ink/30 sm:block" />

        <button type="button" className="pixel-btn-sm hidden sm:inline-flex" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyLeft")}>
          좌측
        </button>
        <button type="button" className="pixel-btn-sm hidden sm:inline-flex" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyCenter")}>
          중앙
        </button>
        <button type="button" className="pixel-btn-sm hidden sm:inline-flex" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyRight")}>
          우측
        </button>

        <span className="mx-1 hidden h-5 w-px bg-ink/30 sm:block" />

        <button
          type="button"
          className="pixel-btn-sm"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => imageInputRef.current?.click()}
        >
          이미지 추가
        </button>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => handleImageFiles(e.target.files)}
        />

        <button type="button" className="pixel-btn-sm hidden sm:inline-flex" onMouseDown={(e) => e.preventDefault()} onClick={insertVideo}>
          영상 삽입
        </button>
        <button type="button" className="pixel-btn-sm" onMouseDown={(e) => e.preventDefault()} onClick={insertLink}>
          링크 삽입
        </button>
        <button
          type="button"
          className="pixel-btn-sm hidden sm:inline-flex"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("formatBlock", "blockquote")}
        >
          인용구
        </button>
        <button type="button" className="pixel-btn-sm hidden sm:inline-flex" onMouseDown={(e) => e.preventDefault()} onClick={insertDivider}>
          구분선
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        className="prose-post min-h-[320px] max-w-none bg-creamDark px-4 py-4 text-sm text-ink outline-none"
        data-placeholder={placeholder}
        onInput={emitChange}
        onBlur={emitChange}
        onDrop={(e) => {
          if (e.dataTransfer.files?.length) {
            e.preventDefault();
            handleImageFiles(e.dataTransfer.files);
          }
        }}
      />

      <style jsx global>{`
        [contenteditable][data-placeholder]:empty::before {
          content: attr(data-placeholder);
          color: #4b3b6b80;
          pointer-events: none;
        }
        hr.pixel-divider {
          border: none;
          border-top: 3px dashed #b9aee0;
          margin: 1.5rem 0;
        }
      `}</style>
    </div>
  );
}

function toEmbedUrl(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "");
      return `https://www.youtube.com/embed/${id}`;
    }
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (u.pathname.startsWith("/embed/")) return url;
    }
    return url;
  } catch {
    return url;
  }
}
