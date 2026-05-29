"use client";
import Link from "next/link";
import HeadPage from "../components/header/HeadPage";
import { useAuth } from "../context/AuthContext";
import useDataGroupForStudents from "../hooks/useGroups/useDataForStudents";
import { useDataTeacher } from "../hooks/useTeacher/useDataTeacher";
import { GradesInterface } from "../lib/interface";
import { useDataGrades } from "../hooks/useGrade/useDataGrades";
import { useDataChapters } from "../hooks/useLessons/useDataChapters";
import { useDataYearTests } from "../hooks/useLessons/useDataYearTests";
import {
    BookOpen,
    Users,
    GraduationCap,
    ArrowRight,
    Calculator,
    Loader2,
    Info,
    X,
} from "lucide-react";
import { useState } from "react";

// Получить оценку за конкретное домашнее задание
function getHomeworkGrade(
    gradesData: GradesInterface[] | null,
    homework: { id_chapter: string; difficulty: string; id_year: string },
    studentId: string
): { value: string | number; hasGrade: boolean } {
    const grade = gradesData?.find(
        (g) =>
            g.id_chapter === homework.id_chapter &&
            g.difficulty === homework.difficulty &&
            g.id_year === homework.id_year &&
            g.id_student === studentId
    );
    return {
        value: grade?.grade ?? "—",
        hasGrade: !!grade,
    };
}

// Средняя оценка по всем домашним заданиям группы
function getAverageHomeworkGrade(
    gradesData: GradesInterface[] | null,
    homeworks: { id_chapter: string; difficulty: string; id_year: string }[],
    studentId: string
): string {
    if (!homeworks.length) return "0.0";
    let total = 0;
    let count = 0;
    homeworks.forEach((hw) => {
        const { value, hasGrade } = getHomeworkGrade(gradesData, hw, studentId);
        if (hasGrade && typeof value === "number") {
            total += value;
            count++;
        }
    });
    return count > 0 ? (total / count).toFixed(1) : "0.0";
}

export default function HomeworksPage() {
    const { user } = useAuth();
    const { groupsData } = useDataGroupForStudents(user?.id);
    const { teacherData } = useDataTeacher();
    const { gradesStudentData } = useDataGrades(user?.id);
    const { chaptersData } = useDataChapters();
    const { yearTestsData } = useDataYearTests();

    const [showHomeworkInfo, setShowHomeworkInfo] = useState(false);
    const [selectedHomework, setSelectedHomework] = useState<{
        id_chapter: string;
        difficulty: string;
        id_year: string;
    } | null>(null);

    const handleTeacherName = (id: string) => {
        const teacher = teacherData?.find((item) => item.id === id);
        return teacher?.name || "Неизвестный учитель";
    };

    const getChapterName = (chapterId: string) =>
        chaptersData?.find((ch) => ch.id === chapterId)?.name || chapterId;

    const getYearName = (yearId: string) => {
        const year = yearTestsData?.find((y) => y.id === yearId);
        return year ? (year.type === "drt" ? "ДРТ " : "РТ ") + year.year : yearId;
    };

    const getDifficultyName = (difficulty: string) => {
        const diffMap: Record<string, string> = {
            "1": "Лёгкая (уровень 1)",
            "2": "Средняя (уровень 2)",
            "3": "Сложная (уровень 3)",
            "4": "Очень сложная (уровень 4)",
        };
        return diffMap[difficulty] || difficulty;
    };

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка заданий...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />

            <div className="pt-24 pb-12 px-4">
                <div className="max-w-7xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-4">
                            <BookOpen className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Мои задания
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Выполняйте задания и отслеживайте свои оценки
                        </p>
                    </div>

                    {/* Список групп */}
                    <div className="space-y-6">
                        {groupsData?.map((group) => (
                            <div
                                key={group.id}
                                className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-purple-200/30 border border-white/50 overflow-hidden transition-all duration-300 hover:shadow-2xl"
                            >
                                {/* Заголовок группы */}
                                <div className="bg-gradient-to-r from-purple-100/60 to-pink-100/60 backdrop-blur-sm px-6 py-4 border-b border-white/40">
                                    <div className="flex flex-wrap items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <Users className="w-5 h-5 text-purple-600" />
                                            <h2 className="text-xl font-semibold text-gray-800">
                                                Группа {group.name}
                                            </h2>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <GraduationCap className="w-4 h-4" />
                                            <span>Учитель: {handleTeacherName(group.id_teacher)}</span>
                                        </div>
                                    </div>
                                    {group.description && (
                                        <div className="mt-2 flex items-start gap-2 text-gray-600 bg-white/40 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/30">
                                            <Info className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                                            <span className="text-sm">{group.description}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Таблица заданий */}
                                <div className="p-4 overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-200/60">
                                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">№</th>
                                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Студент</th>
                                                {group?.homeworks.map((homework, i) => (
                                                    <th
                                                        key={i}
                                                        className="text-center py-3 px-4 text-sm font-medium text-gray-500 whitespace-nowrap"
                                                    >
                                                        <div className="flex items-center justify-center gap-1">
                                                            <span>Задание {i + 1}</span>
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedHomework(homework);
                                                                    setShowHomeworkInfo(true);
                                                                }}
                                                                className="text-gray-400 hover:text-purple-600 transition"
                                                                title="Информация о задании"
                                                            >
                                                                <Info className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </th>
                                                ))}
                                                <th className="text-center py-3 px-4 text-sm font-medium text-gray-500">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <Calculator className="w-4 h-4" />
                                                        Среднее
                                                    </div>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="hover:bg-white/40 transition-colors">
                                                <td className="py-4 px-4 text-gray-700 font-medium">1</td>
                                                <td className="py-4 px-4 text-gray-800 font-medium">{user.name}</td>
                                                {group?.homeworks.map((homework) => {
                                                    const { value, hasGrade } = getHomeworkGrade(
                                                        gradesStudentData,
                                                        homework,
                                                        user.id
                                                    );
                                                    return (
                                                        <td
                                                            key={`${homework.id_chapter}_${homework.difficulty}_${homework.id_year}`}
                                                            className="py-3 px-2 text-center"
                                                        >
                                                            <div className="flex flex-col items-center gap-2">
                                                                <div
                                                                    className={`text-xl font-bold ${hasGrade ? "text-purple-700" : "text-gray-400"
                                                                        }`}
                                                                >
                                                                    {value}
                                                                </div>
                                                                <Link
                                                                    href={`/classes?id_chapter=${homework.id_chapter}&difficulty=${homework.difficulty}&id_year=${homework.id_year}&type=chapter`}
                                                                    className="group flex items-center justify-center gap-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium py-2 px-4 rounded-xl shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap"
                                                                >
                                                                    <span>Выполнить</span>
                                                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                                                </Link>
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                                <td className="py-4 px-4 text-center">
                                                    <div className="inline-flex items-center gap-1 bg-purple-100/60 backdrop-blur-sm rounded-full px-4 py-2">
                                                        <span className="text-lg font-bold text-purple-700">
                                                            {getAverageHomeworkGrade(
                                                                gradesStudentData,
                                                                group?.homeworks || [],
                                                                user.id
                                                            )}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Если групп нет */}
                    {groupsData?.length === 0 && (
                        <div className="text-center py-12">
                            <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-8 inline-block">
                                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                <p className="text-gray-600 text-lg">У вас пока нет групп с заданиями</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Модальное окно информации о домашнем задании */}
            {showHomeworkInfo && selectedHomework && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Информация о задании</h3>
                            <button
                                onClick={() => setShowHomeworkInfo(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <span className="font-semibold text-gray-700">Название главы:</span>
                                <p className="text-gray-600">{getChapterName(selectedHomework.id_chapter)}</p>
                            </div>
                            <div>
                                <span className="font-semibold text-gray-700">Год:</span>
                                <p className="text-gray-600">{getYearName(selectedHomework.id_year)}</p>
                            </div>
                            <div>
                                <span className="font-semibold text-gray-700">Сложность:</span>
                                <p className="text-gray-600">{getDifficultyName(selectedHomework.difficulty)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}