"use client";

import { useState, useEffect } from "react";
import HeadPage from "../components/header/HeadPage";
import { useAuth } from "../context/AuthContext";
import { useDataStudents } from "../hooks/useStudents/useDataStudents";
import { Trophy, TrendingUp, Medal, Crown, Loader2, Clock } from "lucide-react";

// Палитра рангов (с рамкой, фоном, текстом)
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

// Функция для вычисления времени до следующего воскресенья 19:00
function getTimeUntilNextReset() {
    const now = new Date();
    const resetDay = 0; // воскресенье
    const resetHour = 19;
    const resetMinute = 0;

    const nextReset = new Date(now);
    nextReset.setDate(now.getDate() + ((resetDay + 7 - now.getDay()) % 7));
    nextReset.setHours(resetHour, resetMinute, 0, 0);

    // Если сегодня воскресенье, но время уже прошло, переносим на следующую неделю
    if (now.getDay() === resetDay && now.getHours() >= resetHour) {
        nextReset.setDate(nextReset.getDate() + 7);
    }

    const diff = nextReset.getTime() - now.getTime();
    if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return { days, hours, minutes, seconds };
}

export default function RatingPage() {
    const { user } = useAuth();
    const [activeRating, setActiveRating] = useState<boolean>(true);
    const { studentsData } = useDataStudents();
    const rangs = ["F", "E", "D", "C", "B", "A", "S", "L"];

    // Состояние таймера
    const [timeLeft, setTimeLeft] = useState(getTimeUntilNextReset());

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(getTimeUntilNextReset());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка рейтинга...</span>
                </div>
            </div>
        );
    }

    const weeklyRatingStudents = studentsData?.filter((student) => student.rang === user.rang);
    // const index = oneRangStudents?.findIndex((student) => student.id === user.id) || 0;
    // const number_rating = Math.floor(index / 5);
    // const weeklyRatingStudents = oneRangStudents
    //     ?.slice(number_rating * 5, number_rating * 5 + 5)
    //     .sort((a, b) => b.weekly_cheack - a.weekly_cheack);

    const ratingStudent = studentsData && [...studentsData]?.sort((a, b) => b.cheack - a.cheack);

    const getMedalIcon = (position: number) => {
        switch (position) {
            case 0: return <Crown className="w-5 h-5 text-yellow-500" />;
            case 1: return <Medal className="w-5 h-5 text-gray-400" />;
            case 2: return <Medal className="w-5 h-5 text-amber-600" />;
            default: return null;
        }
    };

    const getRowStyle = (position: number, isUser: boolean) => {
        if (isUser) return "bg-purple-100/80 border-purple-300 shadow-md";
        if (position === 0) return "bg-gradient-to-r from-yellow-100/80 to-amber-100/80 border-yellow-300";
        if (position === 1) return "bg-gradient-to-r from-gray-100/80 to-slate-100/80 border-gray-300";
        if (position === 2) return "bg-gradient-to-r from-amber-100/80 to-orange-100/80 border-amber-300";
        return "bg-white/60 border-white/40";
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />

            <div className="pt-24 pb-12 px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-4">
                            <Trophy className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Рейтинг
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Соревнуйтесь с другими учениками и повышайте свой ранг
                        </p>
                    </div>

                    {/* Таймер до сброса */}
                    <div className="flex justify-center mb-8">
                        <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/40 px-6 py-4 flex items-center gap-4 animate-in fade-in">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                                <Clock className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">До обновления рейтинга</p>
                                <p className="text-2xl font-bold text-gray-800 tabular-nums">
                                    {String(timeLeft.days).padStart(2, "0")}д :{" "}
                                    {String(timeLeft.hours).padStart(2, "0")}ч :{" "}
                                    {String(timeLeft.minutes).padStart(2, "0")}м :{" "}
                                    {String(timeLeft.seconds).padStart(2, "0")}с
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                    каждое воскресенье в 19:00 (МСК)
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Переключатель рейтинга (только для учеников) */}
                    {user.role === "student" && (
                        <div className="flex justify-center mb-8">
                            <div className="inline-flex p-1.5 bg-white/50 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50">
                                <button
                                    onClick={() => setActiveRating(false)}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${!activeRating
                                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md"
                                        : "text-gray-600 hover:text-gray-800"
                                        }`}
                                >
                                    <Trophy className="w-5 h-5" />
                                    Общий рейтинг
                                </button>
                                <button
                                    onClick={() => setActiveRating(true)}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeRating
                                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md"
                                        : "text-gray-600 hover:text-gray-800"
                                        }`}
                                >
                                    <TrendingUp className="w-5 h-5" />
                                    Еженедельный
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Шкала рангов (для учеников в еженедельном рейтинге) */}
                    {user.role === "student" && activeRating && (
                        <div className="mb-6">
                            <div className="flex justify-center flex-wrap gap-2">
                                {rangs.map((rang) => {
                                    const colorClasses = getRankColor(rang);
                                    const isCurrent = user.rang === rang;
                                    return (
                                        <div
                                            key={rang}
                                            className={`flex items-center justify-center w-12 h-12 rounded-xl font-bold text-sm transition-all border-2 ${isCurrent
                                                ? "scale-110 shadow-lg ring-2 ring-offset-2 ring-purple-300"
                                                : ""
                                                } ${colorClasses}`}
                                        >
                                            {rang}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Основной контент */}
                    <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-2xl shadow-purple-200/30 border border-white/50 p-4 md:p-6">
                        {user.role === "student" ? (
                            activeRating ? (
                                // Еженедельный рейтинг
                                <div className="space-y-2">
                                    {weeklyRatingStudents?.map((student, i) => {
                                        const isUser = student.id === user.id;
                                        const rankClasses = getRankColor(student.rang);
                                        return (
                                            <div
                                                key={student.id}
                                                className={`flex items-center justify-between p-4 rounded-2xl border backdrop-blur-sm transition-all duration-200 hover:scale-[1.01] ${getRowStyle(
                                                    i,
                                                    isUser
                                                )}`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 text-center font-bold text-gray-500">{i + 1}</div>
                                                    {getMedalIcon(i)}
                                                    <div className={`rounded-full border-2 ${rankClasses.split(" ")[0]}`}>
                                                        <img
                                                            src={`/avatars/${student.avatar || "base.jpg"}`}
                                                            alt={student.name}
                                                            className="w-9 h-9 rounded-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className={`font-medium ${isUser ? "text-purple-800" : "text-gray-800"}`}>
                                                            {student.name}
                                                            {isUser && " (Вы)"}
                                                        </span>
                                                        <span className={`text-xs px-2 py-0.5 rounded-full border mt-0.5 w-fit ${rankClasses}`}>
                                                            {student.rang}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-lg text-purple-700">{student.weekly_cheack}</span>
                                                    <span className="text-sm text-gray-500">очков</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {weeklyRatingStudents?.length === 0 && (
                                        <div className="text-center py-8 text-gray-500">Нет данных для отображения</div>
                                    )}
                                </div>
                            ) : (
                                // Общий рейтинг
                                <div className="space-y-2">
                                    {ratingStudent?.map((student, i) => {
                                        const isUser = student.id === user.id;
                                        const rankClasses = getRankColor(student.rang);
                                        return (
                                            <div
                                                key={student.id}
                                                className={`flex items-center justify-between p-4 rounded-2xl border backdrop-blur-sm transition-all duration-200 hover:scale-[1.01] ${getRowStyle(
                                                    i,
                                                    isUser
                                                )}`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 text-center font-bold text-gray-500">{i + 1}</div>
                                                    {getMedalIcon(i)}
                                                    <div className={`rounded-full border-2 ${rankClasses.split(" ")[0]}`}>
                                                        <img
                                                            src={`/avatars/${student.avatar || "base.jpg"}`}
                                                            alt={student.name}
                                                            className="w-9 h-9 rounded-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className={`font-medium ${isUser ? "text-purple-800" : "text-gray-800"}`}>
                                                            {student.name}
                                                            {isUser && " (Вы)"}
                                                        </span>
                                                        <span className={`text-xs px-2 py-0.5 rounded-full border mt-0.5 w-fit ${rankClasses}`}>
                                                            {student.rang}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-lg text-purple-700">{student.cheack}</span>
                                                    <span className="text-sm text-gray-500">очков</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )
                        ) : (
                            // Учитель видит только общий рейтинг
                            <div className="space-y-2">
                                {ratingStudent?.map((student, i) => {
                                    const rankClasses = getRankColor(student.rang);
                                    return (
                                        <div
                                            key={student.id}
                                            className={`flex items-center justify-between p-4 rounded-2xl border backdrop-blur-sm transition-all duration-200 hover:scale-[1.01] ${getRowStyle(
                                                i,
                                                false
                                            )}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 text-center font-bold text-gray-500">{i + 1}</div>
                                                {getMedalIcon(i)}
                                                <div className={`rounded-full border-2 ${rankClasses.split(" ")[0]}`}>
                                                    <img
                                                        src={`/avatars/${student.avatar || "base.jpg"}`}
                                                        alt={student.name}
                                                        className="w-9 h-9 rounded-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-gray-800">{student.name}</span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full border mt-0.5 w-fit ${rankClasses}`}>
                                                        {student.rang}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-lg text-purple-700">{student.cheack}</span>
                                                <span className="text-sm text-gray-500">очков</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}