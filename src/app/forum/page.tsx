"use client";
import { FormEvent, useEffect, useMemo, useState } from "react";
import HeadPage from "../components/header/HeadPage";
import { useAuth } from "../context/AuthContext";
import { useDataForumMessages } from "../hooks/useForum/useDataForumMessages";
import useLike from "../hooks/useForum/useLike";
import { ForumMessagesInterface, StudentInterface } from "../lib/interface";
import Link from "next/link";
import { useDataStudentsIds } from "../hooks/useStudents/useDataStudentsIds";
import { useDataTeachersIds } from "../hooks/useTeacher/useDataTeachersIds";
import { useNewForumMessage } from "../hooks/useForum/useNewForumMessage";
import {
    MessageSquare,
    Plus,
    ThumbsUp,
    ThumbsDown,
    Eye,
    User,
    Lock,
    Globe,
    Users,
    Loader2,
    ChevronDown,
    Send,
    Calendar,
    ArrowUpDown,
} from "lucide-react";

// Единая палитра рангов (без изменений)
const getRankColor = (rank?: string) => {
    switch (rank) {
        case "F": return "border-gray-400 bg-gray-100 text-gray-700";
        case "E": return "border-gray-500 bg-gray-200 text-gray-800";
        case "D": return "border-violet-500 bg-violet-50 text-violet-700";
        case "C": return "border-blue-500 bg-blue-50 text-blue-700";
        case "B": return "border-emerald-500 bg-emerald-50 text-emerald-700";
        case "A": return "border-amber-500 bg-amber-50 text-amber-700";
        case "S": return "border-pink-500 bg-pink-50 text-pink-700";
        case "L": return "border-rose-500 bg-gradient-to-r from-rose-100 via-pink-100 to-purple-100 text-rose-700";
        default: return "border-gray-300 bg-gray-50 text-gray-600";
    }
};

// Форматирование даты
const formatDate = (isoString: string) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
};

// Тип сортировки
type SortOption = 'date_desc' | 'date_asc' | 'rating_desc' | 'rating_asc';

const sortOptions: { value: SortOption; label: string; }[] = [
    { value: 'date_desc', label: 'Сначала новые' },
    { value: 'date_asc', label: 'Сначала старые' },
    { value: 'rating_desc', label: 'По популярности' },
    { value: 'rating_asc', label: 'По непопулярности' },
];

export default function ForumPage() {
    const { user } = useAuth();
    const { newForumMessage } = useNewForumMessage();

    const [activeForum, setActiveForum] = useState("common_forum");
    const [isAnonim, setIsAnonim] = useState<boolean>(false);
    const [isNew, setIsNew] = useState<boolean>(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Сортировка
    const [sortBy, setSortBy] = useState<SortOption>('date_desc');

    const { forumMessagesData } = useDataForumMessages();
    const { updateLike } = useLike();

    const [localForumMessages, setLocalForumMessages] = useState<ForumMessagesInterface[]>([]);

    useEffect(() => {
        setLocalForumMessages(forumMessagesData || []);
    }, [forumMessagesData]);

    const studentIds = useMemo(() => {
        if (!forumMessagesData?.length) return [];
        const ids = [...forumMessagesData]
            .filter((message) => message.role_user === "student")
            .map((message) => message.id_user);
        return [...new Set(ids)];
    }, [forumMessagesData]);

    const teacherIds = useMemo(() => {
        if (!forumMessagesData?.length) return [];
        const ids = [...forumMessagesData]
            .filter((message) => message.role_user === "teacher")
            .map((message) => message.id_user);
        return [...new Set(ids)];
    }, [forumMessagesData]);

    const { students } = useDataStudentsIds(studentIds);
    const { teachers } = useDataTeachersIds(teacherIds);

    const handleLike = async (type: string, message: ForumMessagesInterface) => {
        const userIdRole = `${user.id}_${user.role}`;
        const updates: Array<string> = [];

        if (type === "like") {
            if (message.like.includes(user.id + "_" + user.role)) {
                updates.push("delete_like");
            } else if (message.dislike.includes(user.id + "_" + user.role)) {
                updates.push("new_like", "delete_dislike");
            } else {
                updates.push("new_like");
            }
        } else {
            if (message.dislike.includes(user.id + "_" + user.role)) {
                updates.push("delete_dislike");
            } else if (message.like.includes(user.id + "_" + user.role)) {
                updates.push("new_dislike", "delete_like");
            } else {
                updates.push("new_dislike");
            }
        }

        for (const action of updates) {
            await updateLike(message.id, userIdRole, action, "ForumMessages");
        }

        setLocalForumMessages((prev) =>
            prev.map((msg) => {
                if (msg.id !== message.id) return msg;
                let newLikes = [...msg.like];
                let newDislikes = [...msg.dislike];

                for (const action of updates) {
                    if (action === "new_like") {
                        if (!newLikes.includes(userIdRole)) newLikes.push(userIdRole);
                    } else if (action === "delete_like") {
                        newLikes = newLikes.filter((id) => id !== userIdRole);
                    } else if (action === "new_dislike") {
                        if (!newDislikes.includes(userIdRole)) newDislikes.push(userIdRole);
                    } else if (action === "delete_dislike") {
                        newDislikes = newDislikes.filter((id) => id !== userIdRole);
                    }
                }
                return { ...msg, like: newLikes, dislike: newDislikes };
            })
        );
    };

    const refreshAnswers = async () => {
        try {
            const response = await fetch(`http://localhost:3001/ForumMessages`);
            const data = await response.json();
            setLocalForumMessages(data);
        } catch (error) {
            console.error("Ошибка загрузки ответов:", error);
        }
    };

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const formData = new FormData(event.currentTarget);
        const name = formData.get("name") as string;
        const description = formData.get("description") as string;

        if (!name || !description) {
            setError("Заполните все поля");
            return;
        }

        setIsLoading(true);
        try {
            await newForumMessage(user.id, user.role, isAnonim, activeForum, name, description);
            await refreshAnswers();
            setIsNew(false);
            (event.target as HTMLFormElement).reset();
        } catch (error) {
            setError("Ошибка при создании темы");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка форума...</span>
                </div>
            </div>
        );
    }

    const forumTabs =
        user.role === "student"
            ? [
                { id: "student_forum", label: "Ученический", icon: Users },
                { id: "common_forum", label: "Общий", icon: Globe },
            ]
            : [
                { id: "teacher_forum", label: "Учительский", icon: Lock },
                { id: "common_forum", label: "Общий", icon: Globe },
            ];

    // Фильтрация по типу форума
    const filteredMessages = localForumMessages?.filter((message) => message.type === activeForum);

    // Сортировка
    const sortedMessages = useMemo(() => {
        if (!filteredMessages) return [];
        const sorted = [...filteredMessages];
        switch (sortBy) {
            case 'date_desc':
                sorted.sort((a, b) => {
                    const dateA = a.date ? new Date(a.date).getTime() : 0;
                    const dateB = b.date ? new Date(b.date).getTime() : 0;
                    return dateB - dateA;
                });
                break;
            case 'date_asc':
                sorted.sort((a, b) => {
                    const dateA = a.date ? new Date(a.date).getTime() : 0;
                    const dateB = b.date ? new Date(b.date).getTime() : 0;
                    return dateA - dateB;
                });
                break;
            case 'rating_desc':
                sorted.sort((a, b) => {
                    const ratingA = (a.like?.length || 0) - (a.dislike?.length || 0);
                    const ratingB = (b.like?.length || 0) - (b.dislike?.length || 0);
                    return ratingB - ratingA;
                });
                break;
            case 'rating_asc':
                sorted.sort((a, b) => {
                    const ratingA = (a.like?.length || 0) - (a.dislike?.length || 0);
                    const ratingB = (b.like?.length || 0) - (b.dislike?.length || 0);
                    return ratingA - ratingB;
                });
                break;
        }
        return sorted;
    }, [filteredMessages, sortBy]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />

            <div className="pt-24 pb-12 px-4">
                <div className="max-w-5xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-4">
                            <MessageSquare className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Форум
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Общайтесь с другими пользователями, задавайте вопросы и делитесь опытом
                        </p>
                    </div>

                    {/* Переключатель форумов */}
                    <div className="flex justify-center mb-6">
                        <div className="inline-flex p-1.5 bg-white/50 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50">
                            {forumTabs.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveForum(tab.id)}
                                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeForum === tab.id
                                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md"
                                            : "text-gray-600 hover:text-gray-800"
                                            }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Панель управления: кнопка создания темы и сортировка */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                        <button
                            onClick={() => setIsNew(!isNew)}
                            className="flex items-center gap-2 bg-white/70 backdrop-blur-xl rounded-2xl px-6 py-3 shadow-lg shadow-purple-200/30 border border-white/50 hover:shadow-xl transition-all duration-300 group"
                        >
                            <Plus className="w-5 h-5 text-purple-600 group-hover:rotate-90 transition-transform" />
                            <span className="font-medium text-gray-700">Создать тему</span>
                            <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isNew ? "rotate-180" : ""}`} />
                        </button>

                        {/* Блок сортировки */}
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500 mr-1"><ArrowUpDown className="w-4 h-4 inline" /></span>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as SortOption)}
                                className="bg-white/70 backdrop-blur-xl rounded-xl px-4 py-2 text-gray-700 font-medium border border-white/50 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 appearance-none cursor-pointer"
                            >
                                {sortOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Форма создания темы */}
                    {isNew && (
                        <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
                            <form
                                onSubmit={handleSubmit}
                                className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-purple-200/30 border border-white/50 p-6"
                            >
                                {/* Выбор анонимности */}
                                <div className="flex gap-3 mb-5">
                                    <button
                                        type="button"
                                        onClick={() => setIsAnonim(false)}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all ${!isAnonim
                                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md"
                                            : "bg-gray-100/60 text-gray-600 hover:bg-gray-200/60"
                                            }`}
                                    >
                                        <User className="w-4 h-4" />
                                        {user.name}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsAnonim(true)}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all ${isAnonim
                                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md"
                                            : "bg-gray-100/60 text-gray-600 hover:bg-gray-200/60"
                                            }`}
                                    >
                                        <Lock className="w-4 h-4" />
                                        Анонимно
                                    </button>
                                </div>

                                {/* Поле заголовка */}
                                <div className="mb-4">
                                    <input
                                        name="name"
                                        placeholder="Заголовок темы"
                                        type="text"
                                        className="w-full bg-gray-50/80 border border-gray-200 rounded-2xl px-5 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all"
                                    />
                                </div>

                                {/* Поле описания */}
                                <div className="mb-4">
                                    <textarea
                                        name="description"
                                        placeholder="Описание темы"
                                        className="w-full bg-gray-50/80 border border-gray-200 rounded-2xl px-5 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all min-h-[120px] resize-y"
                                    />
                                </div>

                                {/* Ошибка */}
                                {error && (
                                    <div className="mb-4 text-red-500 text-sm bg-red-50 rounded-xl p-3 border border-red-200">
                                        {error}
                                    </div>
                                )}

                                {/* Кнопка отправки */}
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium py-3 px-4 rounded-2xl shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Создание...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-5 h-5" />
                                            Опубликовать
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Список тем */}
                    <div className="space-y-4">
                        {sortedMessages?.length === 0 ? (
                            <div className="bg-white/40 backdrop-blur-xl rounded-3xl p-12 text-center text-gray-500 border border-white/50">
                                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>Пока нет тем для обсуждения</p>
                                <button
                                    onClick={() => setIsNew(true)}
                                    className="mt-4 text-purple-600 font-medium hover:underline"
                                >
                                    Создать первую тему
                                </button>
                            </div>
                        ) : (
                            sortedMessages?.map((message) => {
                                const answer_user =
                                    message.role_user === "student"
                                        ? students.find((item) => item.id === message.id_user)
                                        : teachers.find((item) => item.id === message.id_user);
                                const display_user = answer_user || (message.id_user === user.id ? user : null);
                                const userRang =
                                    message.role_user === "student" && display_user
                                        ? (display_user as StudentInterface).rang
                                        : "учитель";
                                const rankClasses = getRankColor(userRang);
                                const rating = message.like.length - message.dislike.length;
                                const hasLiked = message.like.includes(user.id + "_" + user.role);
                                const hasDisliked = message.dislike.includes(user.id + "_" + user.role);

                                return (
                                    <div
                                        key={message.id}
                                        className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg shadow-purple-200/30 border border-white/50 p-5 transition-all hover:shadow-xl"
                                    >
                                        <div className="flex flex-col md:flex-row gap-4">
                                            {/* Левая часть с аватаром и автором */}
                                            <div className="flex items-start gap-3 md:w-64 flex-shrink-0">
                                                <div
                                                    className={`rounded-full border-2 ${message.is_anonim ? "border-gray-300" : rankClasses.split(" ")[0]
                                                        }`}
                                                >
                                                    <img
                                                        src={`/avatars/${message.is_anonim
                                                            ? "anonim.jpg"
                                                            : display_user?.avatar || "base.jpg"
                                                            }`}
                                                        alt="avatar"
                                                        className="w-10 h-10 rounded-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="font-medium text-gray-800 truncate">
                                                        {message.is_anonim ? "Аноним" : display_user?.name || "Пользователь"}
                                                    </div>
                                                    {!message.is_anonim && userRang && (
                                                        <span
                                                            className={`inline-block text-xs px-2 py-0.5 rounded-full border ${rankClasses}`}
                                                        >
                                                            {userRang}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Основной контент */}
                                            <div className="flex-1">
                                                {message.date && (
                                                    <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
                                                        <Calendar className="w-3.5 h-3.5" />
                                                        {formatDate(message.date)}
                                                    </div>
                                                )}

                                                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                                                    {message.name}
                                                </h3>

                                                <p className="text-gray-600 mb-4 line-clamp-3">
                                                    {message.description}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-3">
                                                    <Link
                                                        href={`/forum/${message.id}`}
                                                        className="inline-flex items-center gap-2 bg-purple-100/60 backdrop-blur-sm text-purple-700 font-medium py-2 px-4 rounded-xl hover:bg-purple-200/60 transition-all"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        Ответы
                                                    </Link>

                                                    {/* Рейтинг */}
                                                    <div className="flex items-center gap-1 ml-auto">
                                                        <button
                                                            onClick={() => handleLike("like", message)}
                                                            className={`p-2 rounded-xl transition-colors ${hasLiked
                                                                ? "text-green-600 bg-green-100"
                                                                : "text-gray-500 hover:text-green-600 hover:bg-green-50"
                                                                }`}
                                                        >
                                                            <ThumbsUp className="w-5 h-5" />
                                                        </button>
                                                        <span
                                                            className={`font-medium min-w-[2rem] text-center ${rating >= 0 ? "text-green-600" : "text-red-500"
                                                                }`}
                                                        >
                                                            {rating}
                                                        </span>
                                                        <button
                                                            onClick={() => handleLike("dislike", message)}
                                                            className={`p-2 rounded-xl transition-colors ${hasDisliked
                                                                ? "text-red-600 bg-red-100"
                                                                : "text-gray-500 hover:text-red-600 hover:bg-red-50"
                                                                }`}
                                                        >
                                                            <ThumbsDown className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}