"use client";
import { FolderNode } from "@/app/types/fs";
import { getBreadcrumbs } from "@/app/lib/fs-utils";

interface BreadcrumbProps {
  fs: FolderNode;
  folderId: string;
  onNavigate: (id: string) => void;
}

export function Breadcrumb({ fs, folderId, onNavigate }: BreadcrumbProps) {
  const crumbs = getBreadcrumbs(fs, folderId);

  return (
    <nav className="flex items-center gap-1 text-sm min-w-0" aria-label="breadcrumb">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1;
        const label = crumb.id === "root" ? "Home" : crumb.name;
        return (
          <span key={crumb.id} className="flex items-center gap-1 min-w-0">
            {i > 0 && <span className="text-gray-300 text-xs flex-shrink-0">/</span>}
            <button
              className={`truncate transition-colors max-w-32 ${
                isLast
                  ? "text-gray-800 font-medium cursor-default"
                  : "text-gray-400 hover:text-blue-600"
              }`}
              onClick={() => !isLast && onNavigate(crumb.id)}
              disabled={isLast}
            >
              {label}
            </button>
          </span>
        );
      })}
    </nav>
  );
}
