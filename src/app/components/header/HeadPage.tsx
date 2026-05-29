"use client";
import { useEffect, useState } from "react";
import MenuUser from "./MenuUser";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { MessagesInterface } from "@/app/lib/interface";
import useDeleteMessage from "@/app/hooks/useMessages/useDelete";
import { useSendMessage } from "@/app/hooks/useMessages/useSend";
import { useNewStudentGroups } from "@/app/hooks/useGroups/useNewStudentGroups";
import { useDataMessages } from "@/app/hooks/useMessages/useDataMessages";
import { Bell, LogOut, X, Check, ChevronRight, ExternalLink } from "lucide-react";

export default function HeadPage() {
    const { user, logout } = useAuth();
    const [isActiveMenu, setIsActiveMenu] = useState(false);
    const [isActiveMessages, setIsActiveMessages] = useState(false);
    const router = useRouter();

    const { messagesData } = useDataMessages(user?.id, user?.role);
    const { newStudentGroups } = useNewStudentGroups();
    const { deleteMessage } = useDeleteMessage();
    const { sendMessage } = useSendMessage();

    const [localMessages, setLocalMessages] = useState<MessagesInterface[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        setLocalMessages(messagesData || []);
        setUnreadCount(messagesData?.length || 0);
    }, [messagesData]);

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    // Новая палитра рангов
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

    const borderColor = () => {
        return `border-4 ${getRankColor(user?.rang).split(' ')[0]}`;
    };

    const rankBadgeColor = () => {
        return getRankColor(user?.rang);
    };

    const handleAcceptGroup = async (ids: string, message: MessagesInterface) => {
        try {
            await newStudentGroups(ids, user?.id || "");
            await deleteMessage(message.id);
            await sendMessage(message.sender_id, message.sender_role, user.id, user.name, user.role, "accept_to_join_the_group");
            setLocalMessages(prev => prev.filter(msg => msg.id !== message.id));
            setUnreadCount(prev => prev - 1);
        } catch (error) {
            console.error("Ошибка:", error);
        }
    };

    const handleDeclinedGroup = async (message: MessagesInterface) => {
        try {
            await deleteMessage(message.id);
            await sendMessage(message.sender_id, message.sender_role, user.id, user.name, user.role, "declined_to_join_the_group");
            setLocalMessages(prev => prev.filter(msg => msg.id !== message.id));
            setUnreadCount(prev => prev - 1);
        } catch (error) {
            console.error("Ошибка:", error);
        }
    };

    const handleDelete = (message: MessagesInterface) => {
        deleteMessage(message.id);
        setLocalMessages(prev => prev.filter(msg => msg.id !== message.id));
        setUnreadCount(prev => prev - 1);
    };

    const handleMessages = (message: MessagesInterface) => {
        if (message.type.includes("application_to_join_the_group")) {
            let datas = message.type.split("_");
            let ids = datas[datas.length - 1];
            return (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-3 border border-purple-200/50 shadow-sm">
                    <p className="text-gray-700 mb-3">Заявка на вступление в группу от <span className="font-semibold">{message.sender_name}</span></p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleAcceptGroup(ids, message)}
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-2 px-4 rounded-xl text-sm font-medium hover:shadow-md transition-all"
                        >
                            <Check className="w-4 h-4" /> Принять
                        </button>
                        <button
                            onClick={() => handleDeclinedGroup(message)}
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-rose-500 text-white py-2 px-4 rounded-xl text-sm font-medium hover:shadow-md transition-all"
                        >
                            <X className="w-4 h-4" /> Отклонить
                        </button>
                    </div>
                </div>
            );
        }

        if (message.type.includes("accept_to_join_the_group")) {
            return (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-3 border border-green-200/50 shadow-sm">
                    <p className="text-gray-700 mb-3">Заявка на вступление в группу <span className="font-semibold">{message.sender_name}</span> принята</p>
                    <button
                        onClick={() => handleDelete(message)}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 px-4 rounded-xl text-sm font-medium hover:shadow-md transition-all"
                    >
                        Прочитано
                    </button>
                </div>
            );
        }

        if (message.type.includes("declined_to_join_the_group")) {
            return (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-3 border border-gray-200/50 shadow-sm">
                    <p className="text-gray-700 mb-3">Заявка на вступление в группу <span className="font-semibold">{message.sender_name}</span> отклонена</p>
                    <button
                        onClick={() => handleDelete(message)}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 px-4 rounded-xl text-sm font-medium hover:shadow-md transition-all"
                    >
                        Прочитано
                    </button>
                </div>
            );
        }

        if (message.type.includes("new_homework")) {
            return (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-3 border border-blue-200/50 shadow-sm">
                    <p className="text-gray-700 mb-3">Новое задание от <span className="font-semibold">{message.sender_name}</span></p>
                    <button
                        onClick={() => handleDelete(message)}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 px-4 rounded-xl text-sm font-medium hover:shadow-md transition-all"
                    >
                        Прочитано
                    </button>
                </div>
            );
        }

        if (message.type.includes("new_achievements")) {
            return (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-3 border border-amber-200/50 shadow-sm">
                    <p className="text-gray-700 mb-3">Новое достижение!</p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleDelete(message)}
                            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 px-4 rounded-xl text-sm font-medium hover:shadow-md transition-all"
                        >
                            Прочитано
                        </button>
                        <button
                            onClick={() => { handleDelete(message); router.push('/achievements'); }}
                            className="flex-1 flex items-center justify-center gap-2 bg-white border border-purple-300 text-purple-700 py-2 px-4 rounded-xl text-sm font-medium hover:bg-purple-50 transition-all"
                        >
                            <ExternalLink className="w-4 h-4" /> Просмотреть
                        </button>
                    </div>
                </div>
            );
        }

        if (message.type.includes("answer")) {
            let datas = message.type.split("_");
            let ids = datas[datas.length - 1];
            return (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-3 border border-indigo-200/50 shadow-sm">
                    <p className="text-gray-700 mb-3">Новый комментарий на форуме</p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleDelete(message)}
                            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 px-4 rounded-xl text-sm font-medium hover:shadow-md transition-all"
                        >
                            Прочитано
                        </button>
                        <button
                            onClick={() => { handleDelete(message); router.push(`/forum/${ids}`); }}
                            className="flex-1 flex items-center justify-center gap-2 bg-white border border-purple-300 text-purple-700 py-2 px-4 rounded-xl text-sm font-medium hover:bg-purple-50 transition-all"
                        >
                            <ExternalLink className="w-4 h-4" /> Просмотреть
                        </button>
                    </div>
                </div>
            );
        }

        return null;
    };

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 to-pink-100">
                <div className="text-xl text-gray-600">Загрузка...</div>
            </div>
        );
    }

    return (
        <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-start p-4 md:p-6">
            {/* Левая часть - аватар и меню */}
            <div className="relative">
                <button
                    onClick={() => setIsActiveMenu(!isActiveMenu)}
                    className="group flex items-center gap-3 bg-white/70 backdrop-blur-xl rounded-2xl p-2 pr-4 shadow-lg shadow-purple-200/30 border border-white/50 hover:shadow-xl transition-all duration-300"
                >
                    <div className={`rounded-full ${borderColor()} transition-all group-hover:scale-105`}>
                        <img
                            src={`/avatars/${user.avatar}`}
                            alt="avatar"
                            className="w-12 h-12 md:w-14 md:h-14 rounded-full object-cover"
                        />
                    </div>
                    <div className="flex flex-col items-start">
                        <span className="text-xl font-medium text-gray-800">{user.name}</span>
                        {user.role === "student" && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${rankBadgeColor()}`}>
                                Ранг {user.rang}
                            </span>
                        )}
                    </div>
                    <ChevronRight className={`w-5 h-5 text-gray-500 transition-transform duration-300 ${isActiveMenu ? "rotate-90" : ""}`} />
                </button>

                {/* Выпадающее меню */}
                <div
                    className={`absolute top-full left-0 mt-2 w-72 transition-all duration-300 origin-top ${isActiveMenu
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                        }`}
                >
                    <MenuUser />
                </div>
            </div>

            {/* Правая часть - уведомления и выход */}
            <div className="flex items-center gap-3">
                {/* Колокольчик уведомлений */}
                <div className="relative">
                    <button
                        onClick={() => setIsActiveMessages(!isActiveMessages)}
                        className="relative bg-white/70 backdrop-blur-xl rounded-2xl p-3 shadow-lg shadow-purple-200/30 border border-white/50 hover:shadow-xl transition-all duration-300"
                    >
                        <Bell className="w-6 h-6 text-gray-700" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-md">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Панель уведомлений */}
                    <div
                        className={`absolute top-full right-0 mt-2 w-80 max-h-[70vh] overflow-y-auto transition-all duration-300 origin-top-right ${isActiveMessages
                            ? "opacity-100 scale-100 translate-y-0"
                            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                            }`}
                    >
                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-purple-200/40 border border-white/50 p-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-3 px-1">Уведомления</h3>
                            {localMessages.length === 0 ? (
                                <div className="text-center py-6 text-gray-500">
                                    <Bell className="w-10 h-10 mx-auto mb-2 opacity-50" />
                                    <p>Уведомлений нет</p>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {localMessages.map((message) => (
                                        <div key={message.id}>{handleMessages(message)}</div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Кнопка выхода */}
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 bg-white/70 backdrop-blur-xl rounded-2xl px-5 py-3 shadow-lg shadow-purple-200/30 border border-white/50 hover:shadow-xl hover:bg-white/90 transition-all duration-300 group"
                >
                    <LogOut className="w-5 h-5 text-gray-600 group-hover:text-purple-600 transition-colors" />
                    <span className="font-medium text-gray-700 group-hover:text-gray-900">Выйти</span>
                </button>
            </div>
        </header>
    );
}