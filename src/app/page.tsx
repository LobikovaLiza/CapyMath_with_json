"use client";
import Link from "next/link";
import HomePage from "./components/home/HomePage";
import HeadPage from "./components/header/HeadPage";
import { useAuth } from "./context/AuthContext";
import { LogIn, Sparkles } from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 p-4">
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl shadow-purple-200/50 border border-white/50 p-8 md:p-12 max-w-md w-full text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-6">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent mb-3">
            Добро пожаловать
          </h1>
          <p className="text-gray-600 mb-8">
            Войдите в аккаунт, чтобы получить доступ к учебным материалам и отслеживать свой прогресс
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium px-8 py-4 rounded-2xl shadow-lg shadow-purple-300/50 hover:shadow-xl hover:shadow-purple-400/50 transform hover:-translate-y-0.5 transition-all duration-300"
          >
            <LogIn className="w-5 h-5" />
            Войти в аккаунт
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      <HeadPage />
      <HomePage />
    </div>
  );
}
