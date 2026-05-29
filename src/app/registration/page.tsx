"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Link from "next/link";
import { Mail, User, Lock, UserPlus, Sparkles } from "lucide-react";
import bcrypt from "bcryptjs";

export default function RegistrationPage() {
    const [active, setActive] = useState<string | null>("Students");
    const [error, setError] = useState<string | null>("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { login } = useAuth();

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);
        setError("");

        const formData = new FormData(event.currentTarget);
        const email = formData.get("email") as string;
        const name = formData.get("name") as string;
        const password = formData.get("password") as string;
        const password2 = formData.get("password2") as string;

        if (!email || !password || !name) {
            setError("Пожалуйста, заполните все поля");
            setIsLoading(false);
            return;
        }

        if (password !== password2) {
            setError("Пароли не совпадают");
            setIsLoading(false);
            return;
        }

        try {
            const salt = bcrypt.genSaltSync(10);
            const hashedPassword = bcrypt.hashSync(password, salt);

            let user = {};
            if (active === "Students") {
                user = {
                    email: email,
                    name: name,
                    password: hashedPassword,
                    role: "student",
                    rang: "F",
                    avatar: "base.jpg",
                    cheack: 0,
                    weekly_cheack: 0,
                    achievements: [],
                };
            } else {
                user = {
                    email: email,
                    name: name,
                    password: hashedPassword,
                    role: "teacher",
                    avatar: "base.jpg",
                };
            }

            const responseUsers = await fetch(`http://localhost:3001/${active}`);
            const users = await responseUsers.json();

            if (users.find((u: any) => u.email === email)) {
                setError("На данный адрес электронной почты уже зарегистрирован аккаунт");
                setIsLoading(false);
                return;
            }

            const response = await fetch(`http://localhost:3001/${active}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(user),
            });

            if (response.ok) {
                router.push("/login");
            } else {
                setError("Ошибка при создании аккаунта. Попробуйте позже.");
            }
        } catch (error) {
            console.error("Error:", error);
            setError("Произошла ошибка соединения.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 p-4">
            <div className="w-full max-w-md">
                {/* Main card */}
                <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl shadow-purple-200/50 border border-white/50 p-8 md:p-10 transition-all duration-300 hover:shadow-purple-300/40">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-4">
                            <UserPlus className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Регистрация
                        </h1>
                        <p className="text-gray-500 mt-2 text-sm">
                            Создайте аккаунт и начните обучение
                        </p>
                    </div>

                    {/* Role toggle */}
                    <div className="flex gap-3 p-1.5 bg-gray-100/80 rounded-2xl mb-8 backdrop-blur-sm">
                        <button
                            type="button"
                            onClick={() => setActive("Students")}
                            className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm transition-all duration-300 ${active === "Students"
                                ? "bg-white shadow-md text-purple-700 scale-[1.02]"
                                : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
                                }`}
                        >
                            🎓 Ученик
                        </button>
                        <button
                            type="button"
                            onClick={() => setActive("Teachers")}
                            className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm transition-all duration-300 ${active === "Teachers"
                                ? "bg-white shadow-md text-purple-700 scale-[1.02]"
                                : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
                                }`}
                        >
                            👩‍🏫 Учитель
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email field */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                            </div>
                            <input
                                name="email"
                                type="email"
                                placeholder="Email"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50/80 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 focus:bg-white transition-all duration-300"
                            />
                        </div>

                        {/* Name field */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                            </div>
                            <input
                                name="name"
                                type="text"
                                placeholder="Имя пользователя"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50/80 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 focus:bg-white transition-all duration-300"
                            />
                        </div>

                        {/* Password field */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                            </div>
                            <input
                                name="password"
                                type="password"
                                placeholder="Пароль"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50/80 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 focus:bg-white transition-all duration-300"
                            />
                        </div>

                        {/* Confirm Password field */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                            </div>
                            <input
                                name="password2"
                                type="password"
                                placeholder="Повторите пароль"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50/80 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 focus:bg-white transition-all duration-300"
                            />
                        </div>

                        {/* Error message */}
                        {error && (
                            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100 animate-shake">
                                {error}
                            </div>
                        )}

                        {/* Submit button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-2xl shadow-lg shadow-purple-300/50 hover:shadow-xl hover:shadow-purple-400/50 transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                            fill="none"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        />
                                    </svg>
                                    Регистрация...
                                </span>
                            ) : (
                                "Зарегистрироваться"
                            )}
                        </button>
                    </form>

                    {/* Sign in link */}
                    <div className="mt-8 text-center">
                        <p className="text-gray-500 text-sm">
                            Уже есть аккаунт?{" "}
                            <Link
                                href="/login"
                                className="font-semibold text-purple-600 hover:text-purple-800 transition-colors underline-offset-4 hover:underline"
                            >
                                Войти
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Footer text */}
                <p className="text-center text-gray-400 text-xs mt-6">
                    © 2026 Capymath
                </p>
            </div>

            {/* Custom animation for error shake */}
            <style jsx>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-2px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(2px);
          }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
        </div>
    );
}