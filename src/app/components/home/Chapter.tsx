"use client";

import { useAuth } from "@/app/context/AuthContext";
import { useDataChapterGrade } from "@/app/hooks/useGrade/useDataChapterGrade";
import { useDataGrades } from "@/app/hooks/useGrade/useDataGrades";
import { ChapterInterface } from "@/app/lib/interface";
import Link from "next/link";
import { useState } from "react";
import { BookOpen, ChevronDown, CheckCircle, Lock, Sigma, Shapes } from "lucide-react";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";

interface ChapterProps {
    chapter: ChapterInterface;
    activeGivenAll: boolean;
}

const partLabels: Record<string, string[]> = {
    "Часть A": ["Сложность А1 – А9", "Сложность А10 – А18"],
    "Часть Б": ["Сложность Б1 – Б7", "Сложность Б8 – Б14"],
};

export default function Chapter({ chapter, activeGivenAll }: ChapterProps) {
    const [activePart, setActivePart] = useState<string | null>(null);
    const { user } = useAuth();
    const { gradesStudentData } = useDataGrades(user?.id);
    const { chaptersGradeData } = useDataChapterGrade(chapter.id, user?.id);
    const { yearTestsData } = useDataYearTests();
    const parts = ["Часть A", "Часть Б"];
    const SectionIcon = chapter.section === 'algebra' ? Sigma : chapter.section === 'geometry' ? Shapes : BookOpen;

    function handleGradeForPart(part: string): string | number {
        const grade = chaptersGradeData?.lessons_info.find((g) => g.id === part);
        return activeGivenAll
            ? grade?.grade_for_level_given_all || "—"
            : grade?.grade_for_level || "—";
    }

    function handleGrade(difficulty: string, id_year: string): string | number {
        const grade = gradesStudentData?.find(
            (g) => (g.id_chapter == chapter.id && g.difficulty === difficulty && g.id_year === id_year)
        );
        return grade?.grade?.toFixed(0) || "—";
    }

    const togglePart = (part: string) => {
        setActivePart((prev) => (prev === part ? null : part));
    };

    const overallGrade = activeGivenAll
        ? chaptersGradeData?.grade_for_lesson_given_all || "—"
        : chaptersGradeData?.grade_for_lesson || "—";

    return (
        <div className="mb-6">
            {/* Заголовок урока */}
            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-2xl border border-white/40 shadow-lg overflow-hidden">
                <div className="flex items-center justify-between p-4 md:p-5">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md`}>
                            <SectionIcon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-purple-700 font-medium">Урок {chapter.id}</p>
                            <h3 className="text-xl font-semibold text-gray-800">{chapter.name}</h3>
                        </div>
                    </div>

                    {user?.role === "student" && (
                        <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/50 shadow-sm">
                            <span className="text-sm text-gray-500">Оценка</span>
                            <span className="ml-2 text-2xl font-bold text-purple-700">{overallGrade}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Кнопки выбора части */}
            <div className="flex flex-wrap justify-center gap-4 mt-5">
                {parts.map((part, i) => {
                    const id_part = part === "Часть A" ? "A" : "B"
                    const grade = handleGradeForPart(id_part);
                    const isOpen = activePart === part;
                    return (
                        <div key={i} className="w-full max-w-xl">
                            <button
                                onClick={() => togglePart(part)}
                                className={`w-full flex items-center justify-between gap-3 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${isOpen
                                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                                    : "bg-white/60 backdrop-blur-sm text-gray-700 border border-white/40 hover:bg-white/80 hover:shadow-md"
                                    }`}
                            >
                                <span className="flex items-center gap-2">
                                    {part}
                                    {user?.role === "student" && (
                                        <span className={`text-sm font-semibold ${isOpen ? "text-white/90" : "text-purple-600"}`}>
                                            ({grade})
                                        </span>
                                    )}
                                </span>
                                <ChevronDown
                                    className={`w-5 h-5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                                />
                            </button>

                            {/* Выпадающая панель с подразделами */}
                            {isOpen && (
                                <div className="mt-4 animate-in slide-in-from-top-2 duration-300 space-y-4">
                                    {parts?.map((test, idx) => (
                                        <div
                                            key={idx}
                                            className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/50 shadow-xl p-5"
                                        >
                                            <h4 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
                                                <SectionIcon className="w-4 h-4 text-purple-500" />
                                                {partLabels[part][idx]}
                                            </h4>
                                            <div className="flex flex-wrap gap-3">
                                                {yearTestsData?.map((year, ids) => {
                                                    const difficulty = i === 0 ? i + idx + 1 : i + idx + 2
                                                    const grade = user?.role === "student" ? handleGrade(String(difficulty), year.id) : null;
                                                    const hasGrade = grade !== "—" && grade !== "x";
                                                    const testName = (year.type === "drt" ? "ДРТ " : "РТ ") + year.year;

                                                    return (
                                                        <Link
                                                            key={ids}
                                                            href={`/classes?id_chapter=${chapter.id}&difficulty=${difficulty}&id_year=${year.id}&type=chapter`}
                                                            className="group relative"
                                                        >
                                                            <div
                                                                className={`min-w-[5rem] h-16 px-3 rounded-xl flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:scale-105 hover:shadow-md ${user?.role === "student"
                                                                    ? hasGrade
                                                                        ? "bg-gradient-to-br from-green-400 to-emerald-500 text-white"
                                                                        : "bg-gray-100/80 text-gray-600 border border-gray-200/50"
                                                                    : "bg-purple-100/80 text-purple-700 border border-purple-200/50"
                                                                    }`}
                                                            >
                                                                <span className="text-sm font-semibold leading-tight whitespace-nowrap">
                                                                    {testName}
                                                                </span>
                                                                {user?.role === "student" && (
                                                                    <span className="text-[10px] font-medium leading-tight mt-0.5">
                                                                        {grade === "—" || grade === "x" ? "—" : grade}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {user?.role === "student" && hasGrade && (
                                                                <CheckCircle className="absolute -top-1 -right-1 w-4 h-4 text-white bg-green-500 rounded-full p-0.5" />
                                                            )}
                                                            {user?.role === "student" && !hasGrade && (
                                                                <Lock className="absolute -top-1 -right-1 w-4 h-4 text-gray-400 bg-white rounded-full p-0.5" />
                                                            )}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}