"use client";

import Chapter from "./Chapter";
import Year from "./Year";
import { useDataChapters } from "@/app/hooks/useLessons/useDataChapters";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";
import { ChapterInterface } from "@/app/lib/interface";
import { BookOpen, Calendar, Sparkles, CheckCircle, Layers, Sigma, Shapes } from "lucide-react";
import { useState } from "react";
import FilterTasks from "./FilterTasks";

export default function HomePage() {
    const [activeHead, setActiveHead] = useState("chapter");
    const [activeGivenAll, setActiveGivenAll] = useState(false);
    const [selectedSection, setSelectedSection] = useState<"all" | "algebra" | "geometry">("all");
    const { chaptersData } = useDataChapters();
    const { yearTestsData } = useDataYearTests();

    const tabs = [
        { id: "chapter", label: "По темам", icon: BookOpen },
        { id: "year", label: "По годам", icon: Calendar },
        { id: "filterTasks", label: "Фильтры", icon: Sparkles },
    ];

    // Фильтрация глав по выбранной секции
    const filteredChapters = (chaptersData || []).filter((chapter) => {
        if (selectedSection === "all") return true;
        return chapter.section === selectedSection;
    });

    // Группировка по секциям после фильтрации
    const groupedChapters = filteredChapters.reduce((acc, chapter) => {
        const section = chapter.section || "other";
        if (!acc[section]) acc[section] = [];
        acc[section].push(chapter);
        return acc;
    }, {} as Record<string, ChapterInterface[]>);

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <div className="pt-24 pb-12 px-4">
                <div className="max-w-5xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-4">
                            <Layers className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Учебные материалы
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Изучайте темы, выполняйте задания и отслеживайте прогресс
                        </p>
                    </div>

                    {/* Переключатели */}
                    <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-xl shadow-purple-200/30 border border-white/50 p-6 mb-6">
                        {/* Основные вкладки */}
                        <div className="flex flex-wrap justify-center gap-3 mb-6">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeHead === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveHead(tab.id)}
                                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${isActive
                                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg scale-105"
                                            : "bg-white/60 backdrop-blur-sm text-gray-700 border border-white/40 hover:bg-white/80"
                                            }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Переключатель учёта оценок */}
                        <div className="flex flex-wrap justify-center gap-3 mb-6">
                            <button
                                onClick={() => setActiveGivenAll(false)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${!activeGivenAll
                                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg scale-105"
                                    : "bg-white/60 backdrop-blur-sm text-gray-700 border border-white/40 hover:bg-white/80"
                                    }`}
                            >
                                <CheckCircle className="w-5 h-5" />
                                Учитывать только пройденные
                            </button>
                            <button
                                onClick={() => setActiveGivenAll(true)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeGivenAll
                                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg scale-105"
                                    : "bg-white/60 backdrop-blur-sm text-gray-700 border border-white/40 hover:bg-white/80"
                                    }`}
                            >
                                <Layers className="w-5 h-5" />
                                Учитывать все задания
                            </button>
                        </div>

                        {/* Фильтр по разделам (показывается только на вкладке "По темам") */}
                        {activeHead === "chapter" && (
                            <div className="flex flex-wrap justify-center gap-3 pt-2 border-t border-white/30">
                                <button
                                    onClick={() => setSelectedSection("all")}
                                    className={`px-5 py-2 rounded-xl font-medium transition-all ${selectedSection === "all"
                                        ? "bg-purple-600 text-white shadow-md"
                                        : "bg-white/50 text-gray-700 hover:bg-white/80"
                                        }`}
                                >
                                    Все разделы
                                </button>
                                <button
                                    onClick={() => setSelectedSection("algebra")}
                                    className={`px-5 py-2 rounded-xl font-medium transition-all ${selectedSection === "algebra"
                                        ? "bg-purple-600 text-white shadow-md"
                                        : "bg-white/50 text-gray-700 hover:bg-white/80"
                                        }`}
                                >
                                    <Sigma className="inline w-4 h-4 mr-1" />
                                    Алгебра
                                </button>
                                <button
                                    onClick={() => setSelectedSection("geometry")}
                                    className={`px-5 py-2 rounded-xl font-medium transition-all ${selectedSection === "geometry"
                                        ? "bg-purple-600 text-white shadow-md"
                                        : "bg-white/50 text-gray-700 hover:bg-white/80"
                                        }`}
                                >
                                    <Shapes className="inline w-4 h-4 mr-1" />
                                    Геометрия
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Контент */}
                    <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-xl shadow-purple-200/30 border border-white/50 p-6">
                        {activeHead === "chapter" && (
                            <div className="space-y-8">
                                {Object.entries(groupedChapters).map(([section, chapters]) => (
                                    <div key={section}>
                                        <div className="flex items-center gap-3 mb-4">
                                            <div
                                                className={`w-8 h-8 rounded-xl flex items-center justify-center ${section === "algebra"
                                                    ? "bg-blue-100 text-blue-600"
                                                    : section === "geometry"
                                                        ? "bg-emerald-100 text-emerald-600"
                                                        : "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {section === "algebra" ? <Sigma /> : section === "geometry" ? <Shapes /> : <BookOpen />}
                                            </div>
                                            <h2 className="text-2xl font-bold text-gray-800 capitalize">
                                                {section === "algebra" ? "Алгебра" : section === "geometry" ? "Геометрия" : section}
                                            </h2>
                                        </div>
                                        <div className="space-y-4">
                                            {chapters.map((chapter) => (
                                                <Chapter key={chapter.id} chapter={chapter} activeGivenAll={activeGivenAll} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                {filteredChapters.length === 0 && (
                                    <div className="text-center py-12 text-gray-500">Нет доступных тем</div>
                                )}
                            </div>
                        )}

                        {activeHead === "year" && (
                            <div className="space-y-4">
                                {yearTestsData?.map((year) => (
                                    <Year key={year.id} year={year} activeGivenAll={activeGivenAll} />
                                ))}
                                {yearTestsData?.length === 0 && (
                                    <div className="text-center py-12 text-gray-500">
                                        <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p>Нет тестов по годам</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeHead === "filterTasks" && (
                            <div className="max-w-2xl mx-auto mt-8">
                                <FilterTasks />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}