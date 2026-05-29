"use client";
import HeadPage from "@/app/components/header/HeadPage";
import { useAuth } from "@/app/context/AuthContext";
import { useNewGroups } from "@/app/hooks/useGroups/useNewGroups";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Users, Plus, Loader2, AlertCircle } from "lucide-react";

export default function NewGroups() {
    const { user } = useAuth();
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { newGroups } = useNewGroups();
    const router = useRouter();

    async function handleAddGroup(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);
        const name = formData.get("name") as string;
        const description = formData.get("description") as string;

        if (!name) {
            setError("Пожалуйста, заполните название группы");
            setIsLoading(false);
            return;
        }

        try {
            const newGroup = await newGroups(user.id, name, description);
            if (newGroup) {
                router.push("/groups");
            }
        } catch (err) {
            setError("Ошибка при создании группы");
        } finally {
            setIsLoading(false);
        }
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />

            <div className="pt-24 pb-12 px-4">
                <div className="max-w-2xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-4">
                            <Users className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Новая группа
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Создайте учебную группу и пригласите учеников
                        </p>
                    </div>

                    {/* Форма создания */}
                    <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-purple-200/30 border border-white/50 p-6 md:p-8">
                        <form onSubmit={handleAddGroup} className="space-y-6">
                            {/* Название группы */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Название группы <span className="text-red-500">*</span>
                                </label>
                                <input
                                    name="name"
                                    placeholder="Например: Математика 10А"
                                    type="text"
                                    className="w-full bg-gray-50/80 border border-gray-200 rounded-2xl px-5 py-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all"
                                />
                            </div>

                            {/* Описание группы */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Описание группы
                                </label>
                                <textarea
                                    name="description"
                                    placeholder="Опишите цель группы, расписание или дополнительные детали..."
                                    className="w-full bg-gray-50/80 border border-gray-200 rounded-2xl px-5 py-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all min-h-[120px] resize-y"
                                />
                            </div>

                            {/* Ошибка */}
                            {error && (
                                <div className="bg-red-50/80 backdrop-blur-sm text-red-700 text-sm px-4 py-3 rounded-xl border border-red-200 flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                    {error}
                                </div>
                            )}

                            {/* Кнопка отправки */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="relative z-[60] w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium py-4 px-4 rounded-2xl shadow-lg shadow-purple-300/50 hover:shadow-xl hover:shadow-purple-400/50 transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Создание...
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="w-5 h-5" />
                                            Создать группу
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}