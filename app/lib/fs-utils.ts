import { FSNode, FileNode, FolderNode } from "@/app/types/fs";

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function isFolder(node: FSNode): node is FolderNode {
  return node.type === "folder";
}

export function isFile(node: FSNode): node is FileNode {
  return node.type === "file";
}

export function findNode(root: FSNode, id: string): FSNode | null {
  if (root.id === id) return root;
  if (isFolder(root)) {
    for (const child of root.children) {
      const found = findNode(child, id);
      if (found) return found;
    }
  }
  return null;
}

export function findParent(root: FSNode, id: string): FolderNode | null {
  if (!isFolder(root)) return null;
  for (const child of root.children) {
    if (child.id === id) return root;
    const found = findParent(child, id);
    if (found) return found;
  }
  return null;
}

export function updateNode(root: FSNode, id: string, updater: (n: FSNode) => FSNode): FSNode {
  if (root.id === id) return updater(root);
  if (!isFolder(root)) return root;
  return { ...root, children: root.children.map((c) => updateNode(c, id, updater)) };
}

export function deleteNode(root: FSNode, id: string): FSNode {
  if (!isFolder(root)) return root;
  return {
    ...root,
    children: root.children
      .filter((c) => c.id !== id)
      .map((c) => deleteNode(c, id)),
  };
}

export function getBreadcrumbs(root: FSNode, targetId: string): FSNode[] {
  function trace(node: FSNode, id: string, path: FSNode[]): FSNode[] | null {
    const newPath = [...path, node];
    if (node.id === id) return newPath;
    if (isFolder(node)) {
      for (const child of node.children) {
        const result = trace(child, id, newPath);
        if (result) return result;
      }
    }
    return null;
  }
  return trace(root, targetId, []) ?? [root];
}

export function createDefaultFS(): FolderNode {
  const now = Date.now();
  return {
    id: "root",
    name: "root",
    type: "folder",
    createdAt: now,
    modifiedAt: now,
    children: [
      {
        id: generateId(),
        name: "Documents",
        type: "folder",
        createdAt: now,
        modifiedAt: now,
        children: [
          {
            id: generateId(),
            name: "notes.txt",
            type: "file",
            content: "My Notes\n========\n\nTodo:\n- Buy groceries\n- Read more books\n- Review pull requests",
            createdAt: now,
            modifiedAt: now,
          },
          {
            id: generateId(),
            name: "resume.txt",
            type: "file",
            content: "John Doe\nSoftware Engineer\n\nExperience\n----------\nWebbly Media (2022–present)\n  - Built mini file explorer\n  - Led frontend architecture\n\nAcme Corp (2019–2022)\n  - Full-stack development",
            createdAt: now,
            modifiedAt: now,
          },
        ],
      },
      {
        id: generateId(),
        name: "Projects",
        type: "folder",
        createdAt: now,
        modifiedAt: now,
        children: [
          {
            id: generateId(),
            name: "file-explorer",
            type: "folder",
            createdAt: now,
            modifiedAt: now,
            children: [
              {
                id: generateId(),
                name: "README.txt",
                type: "file",
                content:
                  "# Mini File Explorer\n\nA file manager built with Next.js + TypeScript + Tailwind CSS.\n\nFeatures:\n- Tree sidebar navigation\n- Create / rename / delete files & folders\n- Text file editor with save\n- Persistent state via localStorage",
                createdAt: now,
                modifiedAt: now,
              },
            ],
          },
        ],
      },
      {
        id: generateId(),
        name: "ideas.txt",
        type: "file",
        content: "Random Ideas\n============\n\n1. Build a side project\n2. Learn a new language\n3. Travel somewhere new\n4. Start a blog",
        createdAt: now,
        modifiedAt: now,
      },
    ],
  };
}
