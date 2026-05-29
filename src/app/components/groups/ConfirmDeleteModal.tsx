// app/components/groups/ConfirmDeleteModal.tsx
"use client";
import { X, AlertTriangle } from "lucide-react";

interface ConfirmDeleteModalProps {
    isOpen: boolean;
    groupName: string;
    onClose: () => void;
    onConfirm: () => void;
    loading?: boolean;
}

export default function ConfirmDeleteModal({
    isOpen,
    groupName,
    onClose,
    onConfirm,
    loading = false,
}: ConfirmDeleteModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="w-5 h-5" />
                        <h3 className="text-xl font-bold">Удаление группы</h3>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-gray-700 mb-6">
                    Вы уверены, что хотите удалить группу <span className="font-semibold">{groupName}</span>? Это действие невозможно отменить.
                </p>
                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl text-gray-600 hover:bg-gray-100 transition"
                    >
                        Отмена
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="px-4 py-2 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 disabled:opacity-50 transition"
                    >
                        {loading ? "Удаление..." : "Удалить"}
                    </button>
                </div>
            </div>
        </div>
    );
}