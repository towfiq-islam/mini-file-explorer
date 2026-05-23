export type NodeType = "folder" | "file";

export interface FileNode {
  id: string;
  name: string;
  type: "file";
  content: string;
  createdAt: number;
  modifiedAt: number;
}

export interface FolderNode {
  id: string;
  name: string;
  type: "folder";
  children: FSNode[];
  createdAt: number;
  modifiedAt: number;
}

export type FSNode = FileNode | FolderNode;

export interface ContextMenuState {
  x: number;
  y: number;
  node: FSNode;
}
