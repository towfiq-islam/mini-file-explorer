"use client";

import { FSNode, FolderNode } from "@/app/types/fs";
import { isFolder } from "@/app/lib/fs-utils";

interface TreeNodeProps {
  node: FSNode;
  level: number;
  selectedFolderId: string;
  openFileId: string | null;
  expandedIds: Set<string>;
  onSelectFolder: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onOpenFile: (id: string) => void;
  onContextMenu: (e: React.MouseEvent, node: FSNode) => void;
}

export function SidebarTreeNode({
  node,
  level,
  selectedFolderId,
  openFileId,
  expandedIds,
  onSelectFolder,
  onToggleExpand,
  onOpenFile,
  onContextMenu,
}: TreeNodeProps) {
  const isExpanded = expandedIds.has(node.id);
  const isSelectedFolder = isFolder(node) && selectedFolderId === node.id;
  const isOpenFile = !isFolder(node) && openFileId === node.id;
  const isActive = isSelectedFolder || isOpenFile;

  const handleClick = () => {
    if (isFolder(node)) {
      onSelectFolder(node.id);
      onToggleExpand(node.id);
    } else {
      onOpenFile(node.id);
    }
  };

  return (
    <div>
      <div
        className={`flex items-center gap-1.5 py-1 pr-2 rounded-lg cursor-pointer select-none group text-sm transition-colors ${
          isActive
            ? "bg-blue-50 text-blue-700"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        }`}
        style={{ paddingLeft: `${level * 14 + 8}px` }}
        onClick={handleClick}
        onContextMenu={(e) => onContextMenu(e, node)}
      >
        {isFolder(node) ? (
          <>
            <span className="text-gray-400 text-[10px] w-3 flex-shrink-0 leading-none">
              {isExpanded ? "▾" : "▸"}
            </span>
            <span className="text-sm leading-none">
              {isExpanded ? "📂" : "📁"}
            </span>
          </>
        ) : (
          <>
            <span className="w-3 flex-shrink-0" />
            <span className="text-sm leading-none text-gray-400">📄</span>
          </>
        )}
        <span className="truncate text-[13px] leading-5">{node.name}</span>
      </div>

      {isFolder(node) && isExpanded && (
        <div>
          {(node as FolderNode).children.length === 0 ? (
            <div
              className="text-[11px] text-gray-300 italic"
              style={{ paddingLeft: `${(level + 1) * 14 + 20}px`, paddingTop: 2, paddingBottom: 2 }}
            >
              empty
            </div>
          ) : (
            (node as FolderNode).children.map((child) => (
              <SidebarTreeNode
                key={child.id}
                node={child}
                level={level + 1}
                selectedFolderId={selectedFolderId}
                openFileId={openFileId}
                expandedIds={expandedIds}
                onSelectFolder={onSelectFolder}
                onToggleExpand={onToggleExpand}
                onOpenFile={onOpenFile}
                onContextMenu={onContextMenu}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
