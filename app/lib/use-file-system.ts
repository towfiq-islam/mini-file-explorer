"use client";

import { useState, useEffect, useCallback } from "react";
import { FSNode, FolderNode, FileNode } from "@/app/types/fs";
import {
  generateId,
  isFolder,
  findNode,
  findParent,
  updateNode,
  deleteNode,
  createDefaultFS,
} from "@/app/lib/fs-utils";

const STORAGE_KEY = "mini-file-explorer-fs";

function loadFS(): FolderNode {
  if (typeof window === "undefined") return createDefaultFS();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as FolderNode;
  } catch {}
  return createDefaultFS();
}

export function useFileSystem() {
  const [fs, setFs] = useState<FolderNode>(createDefaultFS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setFs(loadFS());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fs));
    } catch {}
  }, [fs, hydrated]);

  const createItem = useCallback(
    (parentId: string, type: "folder" | "file", name: string) => {
      const now = Date.now();
      const newNode: FSNode =
        type === "folder"
          ? { id: generateId(), name, type: "folder", children: [], createdAt: now, modifiedAt: now }
          : { id: generateId(), name, type: "file", content: "", createdAt: now, modifiedAt: now };

      setFs((prev) =>
        updateNode(prev, parentId, (n) => {
          if (!isFolder(n)) return n;
          return { ...n, children: [...n.children, newNode], modifiedAt: now };
        }) as FolderNode
      );
      return newNode.id;
    },
    []
  );

  const renameItem = useCallback((id: string, newName: string) => {
    setFs((prev) =>
      updateNode(prev, id, (n) => ({ ...n, name: newName, modifiedAt: Date.now() })) as FolderNode
    );
  }, []);

  const deleteItem = useCallback((id: string) => {
    setFs((prev) => deleteNode(prev, id) as FolderNode);
  }, []);

  const saveFileContent = useCallback((id: string, content: string) => {
    setFs((prev) =>
      updateNode(prev, id, (n) => ({ ...n, content, modifiedAt: Date.now() })) as FolderNode
    );
  }, []);

  const getFolder = useCallback(
    (id: string): FolderNode | null => {
      const node = findNode(fs, id);
      return node && isFolder(node) ? node : null;
    },
    [fs]
  );

  const getFile = useCallback(
    (id: string): FileNode | null => {
      const node = findNode(fs, id);
      return node && !isFolder(node) ? node : null;
    },
    [fs]
  );

  const getParent = useCallback(
    (id: string) => findParent(fs, id),
    [fs]
  );

  return {
    fs,
    hydrated,
    createItem,
    renameItem,
    deleteItem,
    saveFileContent,
    getFolder,
    getFile,
    getParent,
  };
}
