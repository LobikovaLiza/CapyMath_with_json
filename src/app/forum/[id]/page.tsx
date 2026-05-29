"use client";
import HeadPage from "@/app/components/header/HeadPage";
import { useAuth } from "@/app/context/AuthContext";
import { useDataForumAnswers } from "@/app/hooks/useForum/useDataForumAnswers";
import { useDataForumMessage } from "@/app/hooks/useForum/useDataForumMessage";
import useLike from "@/app/hooks/useForum/useLike";
import { useNewAnswer } from "@/app/hooks/useForum/useNewAnswer";
import { useSendMessage } from "@/app/hooks/useMessages/useSend";
import { useDataStudentsIds } from "@/app/hooks/useStudents/useDataStudentsIds";
import { useDataTeachersIds } from "@/app/hooks/useTeacher/useDataTeachersIds";
import { ForumAnswersInterface, ForumMessagesInterface, StudentInterface } from "@/app/lib/interface";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
    MessageSquare,
    ThumbsUp,
    ThumbsDown,
    User,
    Lock,
    Send,
    Loader2,
    ArrowLeft,
    Calendar,
    ArrowUpDown,
    Filter,
} from "lucide-react";
import Link from "next/link";
import { useDataStudentId } from "@/app/hooks/useStudents/useDataStudentId";

// Ранговая палитра (без изменений)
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

// Форматирование даты с защитой
const formatDate = (isoString: string | undefined) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
};

type AnswerSortOption = 'date_desc' | 'date_asc' | 'rating_desc' | 'rating_asc';
type AnswerFilterOption = 'all' | 'anonim' | 'named';

const answerSortOptions: { value: AnswerSortOption; label: string }[] = [
    { value: 'date_desc', label: 'Сначала новые' },
    { value: 'date_asc', label: 'Сначала старые' },
    { value: 'rating_desc', label: 'По популярности' },
    { value: 'rating_asc', label: 'По непопулярности' },
];

const answerFilterOptions: { value: AnswerFilterOption; label: string }[] = [
    { value: 'all', label: 'Все ответы' },
    { value: 'anonim', label: 'Только анонимные' },
    { value: 'named', label: 'Только именные' },
];

export default function ForumIdPage() {
    const { user } = useAuth();
    const params = useParams();
    const id = params.id as string;
    const { updateLike } = useLike();
    const { newAnswer } = useNewAnswer();
    const { sendMessage } = useSendMessage();

    const { forumMessageData } = useDataForumMessage(id);
    const { forumAnswersData } = useDataForumAnswers(id);
    const [localForumMessage, setLocalForumMessage] = useState<ForumMessagesInterface | null>(null);
    const [localForumAnswers, setLocalForumAnswers] = useState<ForumAnswersInterface[]>([]);
    const [isAnonim, setIsAnonim] = useState<boolean>(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Состояния сортировки и фильтрации
    const [answerSortBy, setAnswerSortBy] = useState<AnswerSortOption>('date_desc');
    const [answerFilter, setAnswerFilter] = useState<AnswerFilterOption>('all');

    const studentIds = useMemo(() => {
        if (!forumAnswersData?.length) return [];
        const ids = [...forumAnswersData].filter(answer => answer.role_user === "student").map(answer => answer.id_user);
        return [...new Set(ids)];
    }, [forumAnswersData]);

    const teacherIds = useMemo(() => {
        if (!forumAnswersData?.length) return [];
        const ids = [...forumAnswersData].filter(answer => answer.role_user === "teacher").map(answer => answer.id_user);
        return [...new Set(ids)];
    }, [forumAnswersData]);

    const { students } = useDataStudentsIds(studentIds);
    const { teachers } = useDataTeachersIds(teacherIds);
    const { studentData } = useDataStudentId(forumMessageData?.id_user || "");

    useEffect(() => {
        setLocalForumMessage(forumMessageData || null);
    }, [forumMessageData]);

    useEffect(() => {
        setLocalForumAnswers(forumAnswersData || []);
    }, [forumAnswersData]);

    const handleLike = async (type: string, message: ForumMessagesInterface | null | ForumAnswersInterface, view: string) => {
        if (!message) return;
        const userIdRole = `${user.id}_${user.role}`;
        const updates: Array<string> = [];

        if (type === "like") {
            if (message.like.includes(userIdRole)) {
                updates.push("delete_like");
            } else if (message.dislike.includes(userIdRole)) {
                updates.push("new_like", "delete_dislike");
            } else {
                updates.push("new_like");
            }
        } else {
            if (message.dislike.includes(userIdRole)) {
                updates.push("delete_dislike");
            } else if (message.like.includes(userIdRole)) {
                updates.push("new_dislike", "delete_like");
            } else {
                updates.push("new_dislike");
            }
        }

        for (const action of updates) {
            await updateLike(message.id, userIdRole, action, view);
        }

        if (view === "ForumMessages") {
            setLocalForumMessage(prev => {
                if (prev?.id !== message.id) return prev;
                let newLikes = [...prev.like];
                let newDislikes = [...prev.dislike];

                for (const action of updates) {
                    if (action === "new_like") {
                        if (!newLikes.includes(userIdRole)) newLikes.push(userIdRole);
                    } else if (action === "delete_like") {
                        newLikes = newLikes.filter(id => id !== userIdRole);
                    } else if (action === "new_dislike") {
                        if (!newDislikes.includes(userIdRole)) newDislikes.push(userIdRole);
                    } else if (action === "delete_dislike") {
                        newDislikes = newDislikes.filter(id => id !== userIdRole);
                    }
                }
                return { ...prev, like: newLikes, dislike: newDislikes };
            });
        } else {
            setLocalForumAnswers(prev =>
                prev.map(msg => {
                    if (msg.id !== message.id) return msg;
                    let newLikes = [...msg.like];
                    let newDislikes = [...msg.dislike];

                    for (const action of updates) {
                        if (action === "new_like") {
                            if (!newLikes.includes(userIdRole)) newLikes.push(userIdRole);
                        } else if (action === "delete_like") {
                            newLikes = newLikes.filter(id => id !== userIdRole);
                        } else if (action === "new_dislike") {
                            if (!newDislikes.includes(userIdRole)) newDislikes.push(userIdRole);
                        } else if (action === "delete_dislike") {
                            newDislikes = newDislikes.filter(id => id !== userIdRole);
                        }
                    }
                    return { ...msg, like: newLikes, dislike: newDislikes };
                })
            );
        }
    };

    const refreshAnswers = async () => {
        try {
            const response = await fetch(`http://localhost:3001/ForumAnswers?id_message=${id}`);
            const data = await response.json();
            setLocalForumAnswers(data);
        } catch (error) {
            console.error("Ошибка загрузки ответов:", error);
        }
    };

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const formData = new FormData(event.currentTarget);
        const answer = formData.get('answer') as string;

        if (!answer) {
            setError("Введите текст ответа");
            return;
        }

        setIsSubmitting(true);
        try {
            await newAnswer(localForumMessage?.id || "", user.id, user.role, isAnonim, answer);
            await sendMessage(
                localForumMessage?.id_user || "",
                localForumMessage?.role_user || "",
                user.id,
                user.name,
                user.role,
                `answer_${forumMessageData?.id}`
            );
            await refreshAnswers();
            (event.target as HTMLFormElement).reset();
        } catch (error) {
            setError("Ошибка при отправке ответа");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    }

    // Фильтрация + сортировка ответов
    const filteredAndSortedAnswers = useMemo(() => {
        if (!localForumAnswers) return [];
        let result = [...localForumAnswers];

        // Фильтрация
        if (answerFilter === 'anonim') {
            result = result.filter(a => a.is_anonim);
        } else if (answerFilter === 'named') {
            result = result.filter(a => !a.is_anonim);
        }

        // Сортировка
        switch (answerSortBy) {
            case 'date_desc':
                result.sort((a, b) => {
                    const dateA = a.date ? new Date(a.date).getTime() : 0;
                    const dateB = b.date ? new Date(b.date).getTime() : 0;
                    return dateB - dateA;
                });
                break;
            case 'date_asc':
                result.sort((a, b) => {
                    const dateA = a.date ? new Date(a.date).getTime() : 0;
                    const dateB = b.date ? new Date(b.date).getTime() : 0;
                    return dateA - dateB;
                });
                break;
            case 'rating_desc':
                result.sort((a, b) => {
                    const ratingA = (a.like?.length || 0) - (a.dislike?.length || 0);
                    const ratingB = (b.like?.length || 0) - (b.dislike?.length || 0);
                    return ratingB - ratingA;
                });
                break;
            case 'rating_asc':
                result.sort((a, b) => {
                    const ratingA = (a.like?.length || 0) - (a.dislike?.length || 0);
                    const ratingB = (b.like?.length || 0) - (b.dislike?.length || 0);
                    return ratingA - ratingB;
                });
                break;
        }
        return result;
    }, [localForumAnswers, answerSortBy, answerFilter]);

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
            </div>
        );
    }

    if (!localForumMessage) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <HeadPage />
                <div className="pt-24 flex items-center justify-center">
                    <div className="flex items-center gap-3 text-gray-600">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span className="text-xl">Загрузка темы...</span>
                    </div>
                </div>
            </div>
        );
    }

    const messageRating = (localForumMessage.like?.length || 0) - (localForumMessage.dislike?.length || 0);
    const hasLikedMessage = localForumMessage.like.includes(`${user.id}_${user.role}`);
    const hasDislikedMessage = localForumMessage.dislike.includes(`${user.id}_${user.role}`);

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />

            <div className="pt-32 pb-12 px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Кнопка назад */}
                    <Link
                        href="/forum"
                        className="relative z-[60] inline-flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-6 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>Назад к форуму</span>
                    </Link>

                    {/* Основная карточка темы */}
                    <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-purple-200/30 border border-white/50 p-6 mb-8">
                        {/* Заголовок и автор */}
                        <div className="flex items-start gap-4 mb-4">
                            <div className="flex-shrink-0">
                                <img
                                    src={`/avatars/${localForumMessage.is_anonim ? "anonim.jpg" : studentData?.avatar || "base.jpg"}`}
                                    alt="avatar"
                                    className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                                />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <h1 className="text-2xl font-bold text-gray-800">
                                        {localForumMessage.name}
                                    </h1>
                                    {localForumMessage.is_anonim ? (
                                        <span className="text-sm px-3 py-1 rounded-full bg-gray-100 text-gray-600 flex items-center gap-1">
                                            <Lock className="w-3 h-3" />
                                            Аноним
                                        </span>
                                    ) : (
                                        <span className="text-sm text-gray-500">
                                            {studentData?.name || "Пользователь"}
                                        </span>
                                    )}
                                </div>
                                {/* Дата сообщения */}
                                {localForumMessage.date && (
                                    <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1 mb-2">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {formatDate(localForumMessage.date)}
                                    </div>
                                )}
                                <p className="text-gray-600 mt-2 whitespace-pre-wrap">
                                    {localForumMessage.description}
                                </p>
                            </div>
                        </div>

                        {/* Рейтинг темы */}
                        <div className="flex items-center gap-2 pt-4 border-t border-gray-200/50">
                            <button
                                onClick={() => handleLike("like", localForumMessage, "ForumMessages")}
                                className={`p-2 rounded-xl transition-colors ${hasLikedMessage
                                    ? "text-green-600 bg-green-100"
                                    : "text-gray-500 hover:text-green-600 hover:bg-green-50"
                                    }`}
                            >
                                <ThumbsUp className="w-5 h-5" />
                            </button>
                            <span className={`font-medium min-w-[2.5rem] text-center ${messageRating >= 0 ? "text-green-600" : "text-red-500"
                                }`}>
                                {messageRating}
                            </span>
                            <button
                                onClick={() => handleLike("dislike", localForumMessage, "ForumMessages")}
                                className={`p-2 rounded-xl transition-colors ${hasDislikedMessage
                                    ? "text-red-600 bg-red-100"
                                    : "text-gray-500 hover:text-red-600 hover:bg-red-50"
                                    }`}
                            >
                                <ThumbsDown className="w-5 h-5" />
                            </button>
                            <span className="text-sm text-gray-400 ml-auto">
                                <MessageSquare className="w-4 h-4 inline mr-1" />
                                {localForumAnswers.length} ответов
                            </span>
                        </div>
                    </div>

                    {/* Форма ответа */}
                    <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg shadow-purple-200/30 border border-white/50 p-6 mb-8">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Оставить ответ</h2>
                        <form onSubmit={handleSubmit}>
                            {/* Выбор анонимности */}
                            <div className="flex gap-3 mb-5">
                                <button
                                    type="button"
                                    onClick={() => setIsAnonim(false)}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium transition-all ${!isAnonim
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
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium transition-all ${isAnonim
                                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md"
                                        : "bg-gray-100/60 text-gray-600 hover:bg-gray-200/60"
                                        }`}
                                >
                                    <Lock className="w-4 h-4" />
                                    Анонимно
                                </button>
                            </div>

                            {/* Поле ввода */}
                            <textarea
                                name="answer"
                                placeholder="Напишите ваш ответ..."
                                className="w-full bg-gray-50/80 border border-gray-200 rounded-2xl px-5 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all min-h-[120px] resize-y mb-4"
                            />

                            {error && (
                                <div className="mb-4 text-red-500 text-sm bg-red-50 rounded-xl p-3 border border-red-200">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium py-3 px-4 rounded-2xl shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Отправка...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        Отправить ответ
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Заголовок и панель сортировки/фильтрации ответов */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-purple-600" />
                            Ответы ({filteredAndSortedAnswers.length})
                        </h2>
                        <div className="flex items-center gap-3">
                            {/* Сортировка */}
                            <div className="flex items-center gap-1">
                                <ArrowUpDown className="w-4 h-4 text-gray-500" />
                                <select
                                    value={answerSortBy}
                                    onChange={(e) => setAnswerSortBy(e.target.value as AnswerSortOption)}
                                    className="bg-white/70 backdrop-blur-xl rounded-xl px-3 py-1.5 text-sm font-medium text-gray-700 border border-white/50 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 appearance-none cursor-pointer"
                                >
                                    {answerSortOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>
                            {/* Фильтр */}
                            <div className="flex items-center gap-1">
                                <Filter className="w-4 h-4 text-gray-500" />
                                <select
                                    value={answerFilter}
                                    onChange={(e) => setAnswerFilter(e.target.value as AnswerFilterOption)}
                                    className="bg-white/70 backdrop-blur-xl rounded-xl px-3 py-1.5 text-sm font-medium text-gray-700 border border-white/50 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 appearance-none cursor-pointer"
                                >
                                    {answerFilterOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Список ответов */}
                    <div className="space-y-4">
                        {filteredAndSortedAnswers.length === 0 ? (
                            <div className="bg-white/40 backdrop-blur-xl rounded-3xl p-8 text-center text-gray-500 border border-white/50">
                                <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-40" />
                                <p>Нет ответов, соответствующих фильтру</p>
                            </div>
                        ) : (
                            filteredAndSortedAnswers.map((answer) => {
                                const answer_user = answer.role_user === "student"
                                    ? students.find((item) => item.id === answer.id_user)
                                    : teachers.find((item) => item.id === answer.id_user);
                                const display_user = answer_user || (answer.id_user === user.id ? user : null);
                                const userRang = answer.role_user === "student" && display_user ? (display_user as StudentInterface).rang : "";
                                const rankClasses = getRankColor(userRang);
                                const rating = (answer.like?.length || 0) - (answer.dislike?.length || 0);
                                const hasLiked = answer.like.includes(`${user.id}_${user.role}`);
                                const hasDisliked = answer.dislike.includes(`${user.id}_${user.role}`);

                                return (
                                    <div
                                        key={answer.id}
                                        className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-md border border-white/50 p-4 transition-all hover:shadow-lg"
                                    >
                                        <div className="flex gap-4">
                                            {/* Аватар и автор */}
                                            <div className="flex-shrink-0">
                                                <div className={`rounded-full border-2 ${answer.is_anonim ? "border-gray-300" : rankClasses.split(' ')[0]}`}>
                                                    <img
                                                        src={`/avatars/${answer.is_anonim ? "anonim.jpg" : display_user?.avatar || "base.jpg"}`}
                                                        alt="avatar"
                                                        className="w-10 h-10 rounded-full object-cover"
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                                    {answer.is_anonim ? (
                                                        <span className="font-medium text-gray-700 flex items-center gap-1">
                                                            <Lock className="w-3 h-3" />
                                                            Аноним
                                                        </span>
                                                    ) : (
                                                        <span className="font-medium text-gray-800">
                                                            {display_user?.name || "Пользователь"}
                                                        </span>
                                                    )}
                                                    {!answer.is_anonim && userRang && (
                                                        <span className={`text-xs px-2 py-0.5 rounded-full border ${rankClasses}`}>
                                                            {userRang}
                                                        </span>
                                                    )}
                                                    {/* Дата ответа */}
                                                    {answer.date && (
                                                        <span className="text-xs text-gray-400 ml-auto flex items-center gap-1">
                                                            <Calendar className="w-3 h-3" />
                                                            {formatDate(answer.date)}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-gray-600 whitespace-pre-wrap">
                                                    {answer.text}
                                                </p>

                                                {/* Рейтинг ответа */}
                                                <div className="flex items-center gap-2 mt-3">
                                                    <button
                                                        onClick={() => handleLike("like", answer, "ForumAnswers")}
                                                        className={`p-1.5 rounded-lg transition-colors ${hasLiked
                                                            ? "text-green-600 bg-green-100"
                                                            : "text-gray-400 hover:text-green-600 hover:bg-green-50"
                                                            }`}
                                                    >
                                                        <ThumbsUp className="w-4 h-4" />
                                                    </button>
                                                    <span className={`text-sm font-medium min-w-[1.5rem] text-center ${rating >= 0 ? "text-green-600" : "text-red-500"
                                                        }`}>
                                                        {rating}
                                                    </span>
                                                    <button
                                                        onClick={() => handleLike("dislike", answer, "ForumAnswers")}
                                                        className={`p-1.5 rounded-lg transition-colors ${hasDisliked
                                                            ? "text-red-600 bg-red-100"
                                                            : "text-gray-400 hover:text-red-600 hover:bg-red-50"
                                                            }`}
                                                    >
                                                        <ThumbsDown className="w-4 h-4" />
                                                    </button>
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