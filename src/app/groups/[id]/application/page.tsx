"use client";
import HeadPage from "@/app/components/header/HeadPage";
import { useAuth } from "@/app/context/AuthContext";
import { useDataGroups } from "@/app/hooks/useGroups/useDataGroups";
import { useSendMessage } from "@/app/hooks/useMessages/useSend";
import { useDataStudents } from "@/app/hooks/useStudents/useDataStudents";
import { StudentInterface } from "@/app/lib/interface";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Search, X, UserPlus, Send, Users } from "lucide-react";

export default function ApplicationPage() {
    const params = useParams();
    const id = params.id as string;
    const { user } = useAuth();
    const { sendMessage } = useSendMessage();
    const router = useRouter();

    const { groupsData } = useDataGroups(user?.id || "");
    const group = useMemo(() => groupsData?.find((g) => g.id === id), [groupsData, id]);
    const { studentsData } = useDataStudents();

    const [searchQuery, setSearchQuery] = useState("");
    const [studentsToApply, setStudentsToApply] = useState<StudentInterface[]>([]);

    const filteredData = useMemo(() => {
        if (!searchQuery.trim()) return studentsData;
        const query = searchQuery.toLowerCase();
        return studentsData?.filter(
            (item) =>
                item.name.toLowerCase().includes(query) ||
                item.id.toLowerCase().includes(query)
        );
    }, [studentsData, searchQuery]);

    function handleStudentsToApply(item: StudentInterface) {
        if (!studentsToApply.some((s) => s.id === item.id)) {
            setStudentsToApply((old) => [...old, item]);
        }
    }

    function handleDelete(id: string) {
        setStudentsToApply((old) => old.filter((student) => student.id !== id));
    }

    async function handleSendRequest() {
        await Promise.all(
            studentsToApply.map((student) =>
                sendMessage(
                    student.id,
                    student.role,
                    user.id,
                    user.name,
                    user.role,
                    `application_to_join_the_group_id_${group?.id}`
                )
            )
        );
        router.push(`/groups/${group?.id}?id_user=${user.id}`);
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="text-xl text-gray-600 animate-pulse">Загрузка...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />
            <div className="pt-24 pb-12 px-4 sm:px-6">
                <div className="max-w-4xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-10">
                        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            Пригласить нового ученика
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Найдите ученика по имени или ID и отправьте приглашение в группу{" "}
                            <span className="font-semibold text-purple-700">{group?.name}</span>
                        </p>
                    </div>

                    {/* Поисковая строка */}
                    <div className="relative mb-8">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Введите имя или UID ученика..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-white/70 backdrop-blur-lg border border-white/40 rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-gray-800 placeholder-gray-400"
                        />
                    </div>

                    {/* Результаты поиска */}
                    {searchQuery && (
                        <div className="space-y-3 mb-8">
                            {filteredData?.map((item) => {
                                const isAlreadyInGroup = group?.id_student.includes(item.id);
                                return (
                                    <div
                                        key={item.id}
                                        className="bg-white/70 backdrop-blur-md rounded-2xl border border-white/40 shadow-md p-5 flex items-center justify-between transition hover:shadow-lg hover:scale-[1.01]"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                                                {item.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-800">{item.name}</h3>
                                                <p className="text-sm text-gray-500">UID: {item.id}</p>
                                            </div>
                                        </div>

                                        {isAlreadyInGroup ? (
                                            <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-xl text-sm font-medium">
                                                Уже в группе
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => handleStudentsToApply(item)}
                                                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium flex items-center gap-2 hover:from-purple-600 hover:to-pink-600 transition shadow-md"
                                            >
                                                <UserPlus className="w-4 h-4" />
                                                Выбрать
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                            {filteredData?.length === 0 && (
                                <div className="text-center py-8 text-gray-500">
                                    Никого не найдено по вашему запросу
                                </div>
                            )}
                        </div>
                    )}

                    {/* Выбранные студенты */}
                    {studentsToApply.length > 0 && (
                        <div className="mb-10">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <Users className="w-5 h-5 text-purple-600" />
                                Выбранные ученики ({studentsToApply.length})
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {studentsToApply.map((student) => (
                                    <div
                                        key={student.id}
                                        className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/40 shadow-md p-4 flex items-center justify-between hover:shadow-lg transition"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                                                {student.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">{student.name}</p>
                                                <p className="text-xs text-gray-500">UID: {student.id}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(student.id)}
                                            className="text-gray-400 hover:text-red-500 transition p-1 rounded-full hover:bg-red-50"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Кнопка отправки */}
                    <div className="flex justify-center">
                        <button
                            onClick={handleSendRequest}
                            disabled={studentsToApply.length === 0}
                            className={`flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold text-lg transition-all shadow-xl ${studentsToApply.length > 0
                                ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 cursor-pointer"
                                : "bg-gray-200 text-gray-400 cursor-not-allowed"
                                }`}
                        >
                            <Send className="w-5 h-5" />
                            Отправить {studentsToApply.length > 0 && `(${studentsToApply.length})`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}