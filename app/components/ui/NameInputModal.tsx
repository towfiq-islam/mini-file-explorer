"use client";

import { useEffect, useRef, useState } from "react";
import { Modal } from "@/app/components/ui/Modal";

interface NameInputModalProps {
  title: string;
  defaultValue: string;
  confirmLabel: string;
  onConfirm: (name: string) => void;
  onCancel: () => void;
}

export function NameInputModal({
  title,
  defaultValue,
  confirmLabel,
  onConfirm,
  onCancel,
}: NameInputModalProps) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleConfirm = () => {
    const trimmed = value.trim();
    if (trimmed) onConfirm(trimmed);
  };

  return (
    <Modal title={title} onClose={onCancel}>
      <input
        ref={inputRef}
        type="text"
        className="w-full mt-1 mb-4 px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === "Enter") handleConfirm();
          if (e.key === "Escape") onCancel();
        }}
      />
      <div className="flex gap-2">
        <button
          className="flex-1 py-2 cursor-pointer text-sm font-medium bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          onClick={handleConfirm}
        >
          {confirmLabel}
        </button>
        <button
          className="flex-1 cursor-pointer py-2 text-sm border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-gray-700"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </Modal>
  );
}
