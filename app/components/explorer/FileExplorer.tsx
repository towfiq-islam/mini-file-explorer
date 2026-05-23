"use client";

import { useState, useCallback, useRef } from "react";
import { FSNode, FolderNode, FileNode } from "@/app/types/fs";
import { isFolder, findNode } from "@/app/lib/fs-utils";
import { useFileSystem } from "@/app/lib/use-file-system";
import { Sidebar } from "./Sidebar";
import { MainPanel } from "./MainPanel";
import { FileEditor } from "./FileEditor";
import { ContextMenu } from "./ContextMenu";
import { NameInputModal } from "@/app/components/ui/NameInputModal";

type ModalState =
  | { type: "rename"; node: FSNode }
  | { type: "new"; parentId: string; itemType: "folder" | "file" }
  | null;

export function FileExplorer() {
  const {
    fs,
    hydrated,
    createItem,
    renameItem,
    deleteItem,
    saveFileContent,
    getFolder,
    getFile,
    getParent,
  } = useFileSystem();

  const [selectedFolderId, setSelectedFolderId] = useState<string>("root");
  const [openFileId, setOpenFileId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(["root"]));
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; node: FSNode } | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  // Sidebar resize
  const [sidebarWidth, setSidebarWidth] = useState(220);
  const dragRef = useRef(false);

  const handleSidebarMouseDown = useCallback(
    (e: React.MouseEvent) => {
      dragRef.current = true;
      const startX = e.clientX;
      const startW = sidebarWidth;
      const onMove = (ev: MouseEvent) => {
        if (!dragRef.current) return;
        setSidebarWidth(Math.max(160, Math.min(360, startW + ev.clientX - startX)));
      };
      const onUp = () => {
        dragRef.current = false;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [sidebarWidth]
  );

  const navigateToFolder = useCallback(
    (id: string) => {
      setSelectedFolderId(id);
      setOpenFileId(null);
      setExpandedIds((prev) => new Set([...prev, id]));
    },
    []
  );

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleOpenFile = useCallback((id: string) => {
    setOpenFileId(id);
  }, []);

  const handleContextMenu = useCallback((e: React.MouseEvent, node: FSNode) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, node });
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      if (!confirm("Delete this item? This cannot be undone.")) return;
      const parent = getParent(id);
      deleteItem(id);
      if (selectedFolderId === id) setSelectedFolderId(parent?.id ?? "root");
      if (openFileId === id) setOpenFileId(null);
    },
    [deleteItem, getParent, selectedFolderId, openFileId]
  );

  const handleModalConfirm = useCallback(
    (name: string) => {
      if (!modal) return;
      if (modal.type === "rename") {
        renameItem(modal.node.id, name);
      } else {
        const newId = createItem(modal.parentId, modal.itemType, name);
        if (modal.itemType === "folder") {
          navigateToFolder(modal.parentId);
        } else {
          setOpenFileId(newId ?? null);
          navigateToFolder(modal.parentId);
        }
      }
      setModal(null);
    },
    [modal, renameItem, createItem, navigateToFolder]
  );

  const currentFolder = getFolder(selectedFolderId) ?? (findNode(fs, "root") as FolderNode);
  const openFile = openFileId ? getFile(openFileId) : null;

  if (!hydrated) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-300 text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* Sidebar */}
      <div className="flex-shrink-0 h-full" style={{ width: sidebarWidth }}>
        <Sidebar
          fs={fs}
          selectedFolderId={selectedFolderId}
          openFileId={openFileId}
          expandedIds={expandedIds}
          onSelectFolder={navigateToFolder}
          onToggleExpand={handleToggleExpand}
          onOpenFile={handleOpenFile}
          onContextMenu={handleContextMenu}
          onNewFolder={() => setModal({ type: "new", parentId: selectedFolderId, itemType: "folder" })}
          onNewFile={() => setModal({ type: "new", parentId: selectedFolderId, itemType: "file" })}
        />
      </div>

      {/* Resize handle */}
      <div
        className="w-[3px] flex-shrink-0 cursor-col-resize hover:bg-blue-400 bg-gray-200 transition-colors"
        onMouseDown={handleSidebarMouseDown}
      />

      {/* Main content */}
      <div className="flex-1 min-w-0 h-full">
        {openFile ? (
          <FileEditor
            file={openFile}
            onSave={saveFileContent}
            onClose={() => setOpenFileId(null)}
            onRename={() => setModal({ type: "rename", node: openFile })}
          />
        ) : (
          <MainPanel
            fs={fs}
            folder={currentFolder}
            onNavigate={navigateToFolder}
            onOpenFile={handleOpenFile}
            onContextMenu={handleContextMenu}
            onNewFolder={() =>
              setModal({ type: "new", parentId: selectedFolderId, itemType: "folder" })
            }
            onNewFile={() =>
              setModal({ type: "new", parentId: selectedFolderId, itemType: "file" })
            }
          />
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          node={contextMenu.node}
          onRename={() => setModal({ type: "rename", node: contextMenu.node })}
          onDelete={() => handleDelete(contextMenu.node.id)}
          onNewFolder={() =>
            setModal({
              type: "new",
              parentId: isFolder(contextMenu.node) ? contextMenu.node.id : (getParent(contextMenu.node.id)?.id ?? "root"),
              itemType: "folder",
            })
          }
          onNewFile={() =>
            setModal({
              type: "new",
              parentId: isFolder(contextMenu.node) ? contextMenu.node.id : (getParent(contextMenu.node.id)?.id ?? "root"),
              itemType: "file",
            })
          }
          onClose={() => setContextMenu(null)}
        />
      )}

      {/* Modal */}
      {modal?.type === "rename" && (
        <NameInputModal
          title={`Rename "${modal.node.name}"`}
          defaultValue={modal.node.name}
          confirmLabel="Rename"
          onConfirm={handleModalConfirm}
          onCancel={() => setModal(null)}
        />
      )}
      {modal?.type === "new" && (
        <NameInputModal
          title={modal.itemType === "folder" ? "📁 New folder" : "📄 New text file"}
          defaultValue={modal.itemType === "folder" ? "New Folder" : "untitled.txt"}
          confirmLabel="Create"
          onConfirm={handleModalConfirm}
          onCancel={() => setModal(null)}
        />
      )}
    </div>
  );
}
