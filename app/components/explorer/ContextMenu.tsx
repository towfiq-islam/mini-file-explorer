"use client";
import { useEffect, useRef } from "react";
import { FSNode } from "@/app/types/fs";
import { isFolder } from "@/app/lib/fs-utils";

interface ContextMenuProps {
  x: number;
  y: number;
  node: FSNode;
  onRename: () => void;
  onDelete: () => void;
  onNewFolder: () => void;
  onNewFile: () => void;
  onClose: () => void;
}

export function ContextMenu({
  x,
  y,
  node,
  onRename,
  onDelete,
  onNewFolder,
  onNewFile,
  onClose,
}: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    setTimeout(() => document.addEventListener("mousedown", handler), 0);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [onClose]);

  // Adjust position if near edge
  const style: React.CSSProperties = {
    position: "fixed",
    left: Math.min(x, window.innerWidth - 180),
    top: Math.min(y, window.innerHeight - 200),
    zIndex: 1000,
  };

  const item = (icon: string, label: string, action: () => void, danger = false) => (
    <button
      key={label}
      className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-sm rounded-lg transition-colors ${
        danger
          ? "text-red-600 hover:bg-red-50"
          : "text-gray-700 hover:bg-gray-100"
      }`}
      onClick={() => { action(); onClose(); }}
    >
      <span className="text-base leading-none">{icon}</span>
      {label}
    </button>
  );

  return (
    <div
      ref={ref}
      style={style}
      className="bg-white border border-gray-200 rounded-xl shadow-xl py-1.5 min-w-44 overflow-hidden"
    >
      {isFolder(node) && (
        <>
          {item("📁", "New folder", onNewFolder)}
          {item("📄", "New text file", onNewFile)}
          <div className="my-1 border-t border-gray-100" />
        </>
      )}
      {item("Edit", "Rename", onRename)}
      {node.id !== "root" && item("Delete", "Delete", onDelete, true)}
    </div>
  );
}
