"use client";

import { FSNode, FolderNode } from "@/app/types/fs";
import { isFolder } from "@/app/lib/fs-utils";
import { Breadcrumb } from "./Breadcrumb";

interface MainPanelProps {
  fs: FolderNode;
  folder: FolderNode;
  onNavigate: (id: string) => void;
  onOpenFile: (id: string) => void;
  onContextMenu: (e: React.MouseEvent, node: FSNode) => void;
  onNewFolder: () => void;
  onNewFile: () => void;
}

function PanelItem({
  node,
  onOpen,
  onContextMenu,
}: {
  node: FSNode;
  onOpen: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}) {
  return (
    <div
      className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:bg-blue-50 cursor-pointer select-none w-24 group transition-colors"
      onDoubleClick={onOpen}
      onContextMenu={onContextMenu}
      title={isFolder(node) ? "Double-click to open" : "Double-click to edit"}
    >
      <span className="text-4xl leading-none">{isFolder(node) ? "📁" : "📄"}</span>
      <span className="text-[11px] text-center text-gray-600 break-all leading-tight line-clamp-2 group-hover:text-blue-700">
        {node.name}
      </span>
    </div>
  );
}

export function MainPanel({
  fs,
  folder,
  onNavigate,
  onOpenFile,
  onContextMenu,
  onNewFolder,
  onNewFile,
}: MainPanelProps) {
  const handleOpen = (node: FSNode) => {
    if (isFolder(node)) {
      onNavigate(node.id);
    } else {
      onOpenFile(node.id);
    }
  };

  return (
    <div className="flex flex-col h-full min-w-0">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 h-11 border-b border-gray-200 bg-white flex-shrink-0">
        <Breadcrumb fs={fs} folderId={folder.id} onNavigate={onNavigate} />
        <div className="flex gap-1.5 ml-auto flex-shrink-0">
          <button
            className="flex items-center gap-1.5 px-3 py-1 text-[12px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            onClick={onNewFolder}
          >
            <span className="text-sm">📁</span>
            <span>New folder</span>
          </button>
          <button
            className="flex items-center gap-1.5 px-3 py-1 text-[12px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            onClick={onNewFile}
          >
            <span className="text-sm">📄</span>
            <span>New file</span>
          </button>
        </div>
      </div>

      {/* Content grid */}
      <div
        className="flex-1 overflow-y-auto p-4"
        onContextMenu={(e) => {
          if (e.target === e.currentTarget) onContextMenu(e, folder);
        }}
      >
        {folder.children.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-48 text-gray-300">
            <span className="text-6xl mb-3">📭</span>
            <p className="text-sm">This folder is empty</p>
            <p className="text-xs mt-1 text-gray-200">
              Right-click or use the toolbar to add items
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1 content-start">
            {folder.children.map((item) => (
              <PanelItem
                key={item.id}
                node={item}
                onOpen={() => handleOpen(item)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  onContextMenu(e, item);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
