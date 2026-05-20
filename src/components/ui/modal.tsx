import React from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-surface-container-lowest rounded-[24px] w-full max-w-[480px] p-8 shadow-2xl border border-outline-variant animate-scale-in">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-[20px] font-bold text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-surface-container rounded-full transition-colors cursor-pointer text-on-surface-variant"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
