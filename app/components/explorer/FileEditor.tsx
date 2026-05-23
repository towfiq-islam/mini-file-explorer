"use client";

import { useState, useEffect, useRef } from "react";
import { FileNode } from "@/app/types/fs";

interface FileEditorProps {
  file: FileNode;
  onSave: (id: string, content: string) => void;
  onClose: () => void;
  onRename: () => void;
}

export function FileEditor({ file, onSave, onClose, onRename }: FileEditorProps) {
  const [content, setContent] = useState(file.content);
  const [isDirty, setIsDirty] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContent(file.content);
    setIsDirty(false);
  }, [file.id, file.content]);

  useEffect(() => {
    textareaRef.current?.focus();
  }, [file.id]);

  const handleSave = () => {
    onSave(file.id, content);
    setIsDirty(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      handleSave();
    }
  };

  const modifiedDate = new Date(file.modifiedAt).toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });

  return (
    <div className="flex flex-col h-full min-w-0">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 h-11 border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base leading-none">📄</span>
          <span className="text-sm font-medium text-gray-800 truncate">{file.name}</span>
          {isDirty && (
            <span className="text-[11px] text-orange-500 bg-orange-50 border border-orange-100 px-1.5 py-0.5 rounded-md flex-shrink-0">
              Unsaved
            </span>
          )}
        </div>
        <span className="text-[11px] text-gray-300 ml-auto flex-shrink-0 hidden sm:block">
          Modified {modifiedDate}
        </span>
        <div className="flex gap-1.5 flex-shrink-0">
          <button
            className="px-3 py-1 text-[12px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            onClick={onRename}
          >
            Rename
          </button>
          <button
            className="px-3 py-1 text-[12px] bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={!isDirty}
            onClick={handleSave}
          >
            Save
          </button>
          <button
            className="px-3 py-1 text-[12px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Editor */}
      <textarea
        ref={textareaRef}
        className="flex-1 p-5 font-mono text-sm text-gray-800 resize-none focus:outline-none bg-white leading-relaxed"
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          setIsDirty(true);
        }}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        placeholder="Start typing..."
      />

      {/* Status bar */}
      <div className="h-6 bg-gray-50 border-t border-gray-100 flex items-center px-4 gap-4 flex-shrink-0">
        <span className="text-[11px] text-gray-300">
          {content.length} chars · {content.split("\n").length} lines
        </span>
        <span className="text-[11px] text-gray-300 ml-auto">
          Ctrl+S to save
        </span>
      </div>
    </div>
  );
}
