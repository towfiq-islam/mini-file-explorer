"use client";

import { FSNode, FolderNode } from "@/app/types/fs";
import { SidebarTreeNode } from "./SidebarTreeNode";

interface SidebarProps {
  fs: FolderNode;
  selectedFolderId: string;
  openFileId: string | null;
  expandedIds: Set<string>;
  onSelectFolder: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onOpenFile: (id: string) => void;
  onContextMenu: (e: React.MouseEvent, node: FSNode) => void;
  onNewFolder: () => void;
  onNewFile: () => void;
}

export function Sidebar({
  fs,
  selectedFolderId,
  openFileId,
  expandedIds,
  onSelectFolder,
  onToggleExpand,
  onOpenFile,
  onContextMenu,
  onNewFolder,
  onNewFile,
}: SidebarProps) {
  return (
    <div className="flex flex-col h-full bg-gray-50 border-r border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-200">
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
          Files
        </span>
        <div className="flex gap-0.5">
          <button
            title="New folder"
            className="p-1.5 cursor-pointer rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors"
            onClick={onNewFolder}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M1.5 3A1.5 1.5 0 000 4.5v8A1.5 1.5 0 001.5 14h13A1.5 1.5 0 0016 12.5V6a1.5 1.5 0 00-1.5-1.5H7.621l-.5-1A1.5 1.5 0 005.786 2.5H1.5zM8 8.5a.5.5 0 011 0V10h1.5a.5.5 0 010 1H9v1.5a.5.5 0 01-1 0V11H6.5a.5.5 0 010-1H8V8.5z" />
            </svg>
          </button>
          <button
            title="New text file"
            className="p-1.5 cursor-pointer rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors"
            onClick={onNewFile}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M9.293 0H4a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V4.707L9.293 0zM9.5 3.5v-2l3 3h-2a1 1 0 01-1-1zM8.5 7.5a.5.5 0 011 0v1h1a.5.5 0 010 1h-1v1a.5.5 0 01-1 0v-1h-1a.5.5 0 010-1h1v-1z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto py-1.5 px-1">
        {fs.children.map(child => (
          <SidebarTreeNode
            key={child.id}
            node={child}
            level={0}
            selectedFolderId={selectedFolderId}
            openFileId={openFileId}
            expandedIds={expandedIds}
            onSelectFolder={onSelectFolder}
            onToggleExpand={onToggleExpand}
            onOpenFile={onOpenFile}
            onContextMenu={onContextMenu}
          />
        ))}
        {fs.children.length === 0 && (
          <p className="text-[12px] text-gray-300 text-center mt-6">
            No files yet
          </p>
        )}
      </div>
    </div>
  );
}
