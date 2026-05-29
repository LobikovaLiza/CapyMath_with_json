"use client";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";
import {
    Users,
    Coins,
    TrendingUp,
    Award,
    BookOpen,
    Trophy,
    User,
    BarChart3,
    MessageSquare,
    Home,
    ChevronRight,
} from "lucide-react";

export default function MenuUser() {
    const { user } = useAuth();

    return (
        <div className="w-full max-w-xs mx-auto">
            <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-purple-200/30 border border-white/50 p-4 transition-all duration-300">
                {/* Teacher menu */}
                {user.role === "teacher" ? (
                    <div className="space-y-2">
                        <MenuItem
                            href="/groups"
                            icon={<Users className="w-5 h-5" />}
                            label="Ученики"
                            highlight
                        />
                    </div>
                ) : (
                    /* Student menu */
                    <div className="space-y-1">
                        {/* Stats cards */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-gradient-to-br from-purple-100/60 to-pink-100/60 backdrop-blur-sm rounded-2xl p-3 border border-white/40">
                                <div className="flex items-center gap-2 text-purple-700 mb-1">
                                    <Coins className="w-4 h-4" />
                                    <span className="text-xs font-medium">Счёт</span>
                                </div>
                                <div className="text-2xl font-bold text-gray-800">
                                    {user?.cheack ?? 0}
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-blue-100/60 to-cyan-100/60 backdrop-blur-sm rounded-2xl p-3 border border-white/40">
                                <div className="flex items-center gap-2 text-blue-700 mb-1">
                                    <TrendingUp className="w-4 h-4" />
                                    <span className="text-xs font-medium">Рейтинговый счёт</span>
                                </div>
                                <div className="text-2xl font-bold text-gray-800">
                                    {user?.weekly_cheack ?? 0}
                                </div>
                            </div>
                        </div>

                        {/* Rank display */}
                        <div className="flex items-center justify-between bg-gradient-to-r from-amber-50/80 to-yellow-50/80 backdrop-blur-sm rounded-2xl p-3 border border-amber-200/50 mb-2">
                            <div className="flex items-center gap-2">
                                <div className="bg-amber-100 rounded-full p-1.5">
                                    <Award className="w-4 h-4 text-amber-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Ранг</span>
                            </div>
                            <div className="text-lg font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                                {user?.rang || "F"}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <MenuItem
                                href="/homeworks"
                                icon={<BookOpen className="w-5 h-5" />}
                                label="Задания"
                            />
                            <MenuItem
                                href="/achievements"
                                icon={<Trophy className="w-5 h-5" />}
                                label="Достижения"
                            />
                        </div>
                    </div>
                )}

                {/* Common menu items */}
                <div className="mt-4 pt-2 border-t border-gray-200/50 space-y-1">
                    <MenuItem
                        href="/profile"
                        icon={<User className="w-5 h-5" />}
                        label="Профиль"
                    />
                    <MenuItem
                        href="/rating"
                        icon={<BarChart3 className="w-5 h-5" />}
                        label="Рейтинг"
                    />
                    <MenuItem
                        href="/forum"
                        icon={<MessageSquare className="w-5 h-5" />}
                        label="Форум"
                    />
                    <MenuItem
                        href="/"
                        icon={<Home className="w-5 h-5" />}
                        label="Главная"
                    />
                </div>
            </div>
        </div>
    );
}

// Reusable menu item component with animations
function MenuItem({
    href,
    icon,
    label,
    highlight = false,
}: {
    href: string;
    icon: React.ReactNode;
    label: string;
    highlight?: boolean;
}) {
    return (
        <Link
            href={href}
            className={`group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 ${highlight
                ? "bg-gradient-to-r from-purple-100/70 to-pink-100/70 hover:from-purple-200/80 hover:to-pink-200/80 shadow-sm"
                : "hover:bg-gray-100/50"
                }`}
        >
            <div className="flex items-center gap-3">
                <div
                    className={`${highlight
                        ? "text-purple-700"
                        : "text-gray-500 group-hover:text-purple-600"
                        } transition-colors duration-300`}
                >
                    {icon}
                </div>
                <span
                    className={`text-base font-medium ${highlight
                        ? "text-purple-900"
                        : "text-gray-700 group-hover:text-gray-900"
                        } transition-colors duration-300`}
                >
                    {label}
                </span>
            </div>
            <ChevronRight
                className={`w-4 h-4 ${highlight
                    ? "text-purple-500"
                    : "text-gray-400 group-hover:text-purple-500"
                    } transition-all duration-300 group-hover:translate-x-1`}
            />
        </Link>
    );
}