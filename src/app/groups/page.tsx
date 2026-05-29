// app/groups/page.tsx
"use client";

import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import HeadPage from "../components/header/HeadPage";
import { useDataGroups } from "../hooks/useGroups/useDataGroups";
import { useEditGroup } from "../hooks/useGroups/useEditGroup";
import { useDeleteGroup } from "../hooks/useGroups/useDeleteGroup";
import { Users, Plus, Loader2, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { GroupsInterface } from "@/app/lib/interface";
import EditGroupModal from "../components/groups/EditGroupModal";
import ConfirmDeleteModal from "../components/groups/ConfirmDeleteModal";

export default function Groups() {
    const { user } = useAuth();
    const { groupsData, loadingGroups } = useDataGroups(user?.id);
    const { editGroup } = useEditGroup();
    const { deleteGroup, loading: deleteLoading } = useDeleteGroup();

    const [groups, setGroups] = useState<GroupsInterface[]>([]);
    const [editingGroup, setEditingGroup] = useState<GroupsInterface | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [deletingGroup, setDeletingGroup] = useState<GroupsInterface | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    useEffect(() => {
        if (groupsData) {
            setGroups(groupsData);
        }
    }, [groupsData]);

    const handleEditClick = (e: React.MouseEvent, group: GroupsInterface) => {
        e.preventDefault();
        e.stopPropagation();
        setEditingGroup(group);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (e: React.MouseEvent, group: GroupsInterface) => {
        e.preventDefault();
        e.stopPropagation();
        setDeletingGroup(group);
        setIsDeleteModalOpen(true);
    };

    const handleSave = async (groupId: string, data: Partial<GroupsInterface>) => {
        const updated = await editGroup(groupId, data);
        if (updated) {
            setGroups((prev) =>
                prev.map((g) => (g.id === groupId ? { ...g, ...data } : g))
            );
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingGroup) return;
        const success = await deleteGroup(deletingGroup.id);
        if (success) {
            setGroups((prev) => prev.filter((g) => g.id !== deletingGroup.id));
            setIsDeleteModalOpen(false);
            setDeletingGroup(null);
        }
    };

    if (!user || loadingGroups) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка групп...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />

            <div className="pt-24 pb-12 px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-4">
                            <Users className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Группы
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Управляйте учебными группами и отслеживайте прогресс
                        </p>
                    </div>

                    {/* Список групп */}
                    <div className="space-y-3 mb-8">
                        {groups.length === 0 ? (
                            <div className="bg-white/40 backdrop-blur-xl rounded-3xl p-12 text-center text-gray-500 border border-white/50">
                                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p className="text-lg">У вас пока нет групп</p>
                                <p className="text-sm mt-1">Создайте первую группу, чтобы начать</p>
                            </div>
                        ) : (
                            groups.map((group) => (
                                <div key={group.id} className="relative group">
                                    <Link
                                        href={`/groups/${group.id}?id_user=${user.id}`}
                                        className="block"
                                    >
                                        <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg shadow-purple-200/30 border border-white/50 p-5 transition-all duration-300 hover:shadow-xl hover:scale-[1.01] hover:bg-white/80">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center shadow-md">
                                                        <Users className="w-6 h-6 text-white" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-semibold text-gray-800 group-hover:text-purple-700 transition-colors">
                                                            {group.name}
                                                        </h3>
                                                        {group.description && (
                                                            <p className="text-sm text-gray-500">{group.description}</p>
                                                        )}
                                                        <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                                                            <Users className="w-4 h-4" />
                                                            Участников: {group.id_student?.length || 0}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {/* Кнопка удаления */}
                                                    <button
                                                        onClick={(e) => handleDeleteClick(e, group)}
                                                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-white/80 hover:bg-red-50 text-gray-500 hover:text-red-600 transition shadow-sm"
                                                        title="Удалить группу"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                    {/* Кнопка редактирования */}
                                                    <button
                                                        onClick={(e) => handleEditClick(e, group)}
                                                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-white/80 hover:bg-white text-gray-500 hover:text-purple-600 transition shadow-sm"
                                                        title="Редактировать группу"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Кнопка создания группы */}
                    <div className="flex justify-center">
                        <Link
                            href="/groups/new"
                            className="relative z-[60] inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium px-8 py-4 rounded-2xl shadow-lg shadow-purple-300/50 hover:shadow-xl hover:shadow-purple-400/50 transform hover:-translate-y-0.5 transition-all duration-300"
                        >
                            <Plus className="w-5 h-5" />
                            Создать новую группу
                        </Link>
                    </div>
                </div>
            </div>

            {/* Модальные окна */}
            <EditGroupModal
                group={editingGroup}
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSave={handleSave}
            />

            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                groupName={deletingGroup?.name || ""}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                loading={deleteLoading}
            />
        </div>
    );
}