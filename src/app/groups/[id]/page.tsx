"use client";

import HeadPage from "@/app/components/header/HeadPage";
import { useAuth } from "@/app/context/AuthContext";
import useDataFromUrl from "@/app/hooks/useURL/useDataFromUrl";
import { useDataGroups } from "@/app/hooks/useGroups/useDataGroups";
import { ChapterInterface, YearTestsInterface, GradesInterface, GroupsInterface } from "@/app/lib/interface";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Fragment, JSX, useEffect, useMemo, useRef, useState } from "react";
import { useDataChapterGrade } from "@/app/hooks/useGrade/useDataChapterGrade";
import { useDataStudentsIds } from "@/app/hooks/useStudents/useDataStudentsIds";
import { useDataChapters } from "@/app/hooks/useLessons/useDataChapters";
import { useDataAllGrades } from "@/app/hooks/useGrade/useDataAllGrades";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";
import { useDataYearGrade } from "@/app/hooks/useGrade/useDataYearGrade";
import { BookOpen, Calendar, Users, ChevronDown, ChevronUp, PlusCircle, Send, Info, X, Trash2, Edit3 } from "lucide-react";
import { useDeleteHomework } from "@/app/hooks/useGroups/useDeleteHomework";
import HomeworkTable from "@/app/components/groups/HomeworkTable";
import ChaptersTable from "@/app/components/groups/ChaptersTable";
import YearsTable from "@/app/components/groups/YearsTable";

// ======================
// Вспомогательные функции (без изменений)
// ======================
function getHomeworkGrade(gradesData: GradesInterface[] | null, homework: { id_chapter: string; difficulty: string; id_year: string }, studentId: string): number {
    if (!gradesData) return 0;
    const gradeEntry = gradesData.find(g =>
        g.id_chapter === homework.id_chapter &&
        g.difficulty === homework.difficulty &&
        g.id_year === homework.id_year &&
        g.id_student === studentId &&
        g.var === null
    );
    return gradeEntry?.grade || 0;
}

function getAverageHomeworkGrade(
    gradesData: GradesInterface[] | null,
    homeworks: { id_chapter: string; difficulty: string; id_year: string }[] | undefined,
    studentId: string,
    activeGivenAll: boolean
): number {
    if (!homeworks?.length) return 0;
    let total = 0;
    let count = 0;
    for (const hw of homeworks) {
        const grade = getHomeworkGrade(gradesData, hw, studentId);
        total += grade;
        if (!activeGivenAll && grade > 0) count++;
        else if (activeGivenAll) count++;
    }
    return count === 0 ? 0 : Math.round(total / (activeGivenAll ? homeworks.length : count));
}

function getAverageGradeForDifficulty(
    gradesData: GradesInterface[] | null,
    chapterId: string,
    difficulty: string,
    studentId: string
): number {
    if (!gradesData) return 0;
    const relevant = gradesData.filter(g =>
        g.id_chapter === chapterId &&
        g.difficulty === difficulty &&
        g.id_student === studentId &&
        g.var === null
    );
    if (relevant.length === 0) return 0;
    const total = relevant.reduce((sum, g) => sum + (g.grade || 0), 0);
    return Math.round(total / relevant.length);
}

function getGradeByDifficultyAndYear(
    gradesData: GradesInterface[] | null,
    chapterId: string,
    difficulty: string,
    yearId: string,
    studentId: string
): number {
    const gradeEntry = gradesData?.find(g =>
        g.id_chapter === chapterId &&
        g.difficulty === difficulty &&
        g.id_year === yearId &&
        g.id_student === studentId &&
        g.var === null
    );
    return gradeEntry?.grade || 0;
}

// ======================
// Компоненты ячеек (без изменений)
// ======================
function GradeForLessonCell({ chapterId, userId, activeGivenAll }: { chapterId: string; userId: string; activeGivenAll: boolean }) {
    const { chaptersGradeData } = useDataChapterGrade(chapterId, userId);
    return <>{activeGivenAll ? (chaptersGradeData?.grade_for_lesson_given_all || 0) : (chaptersGradeData?.grade_for_lesson || 0)}</>;
}

function GradeForLevelCell({ chapterId, userId, level, activeGivenAll }: { chapterId: string; userId: string; level: string; activeGivenAll: boolean }) {
    const { chaptersGradeData } = useDataChapterGrade(chapterId, userId);
    const grade = useMemo(() => chaptersGradeData?.lessons_info.find(g => g.id === level), [chaptersGradeData, level]);
    return <>{activeGivenAll ? (grade?.grade_for_level_given_all || 0) : (grade?.grade_for_level || 0)}</>;
}

function GradeForYearCell({ yearId, userId, activeGivenAll }: { yearId: string; userId: string; activeGivenAll: boolean }) {
    const { yearsGradeData } = useDataYearGrade(yearId, userId);
    return <>{activeGivenAll ? (yearsGradeData?.grade_for_test_given_all || 0) : (yearsGradeData?.grade_for_test || 0)}</>;
}

function GradeForVariantCell({ yearId, variant, userId, gradesData }: { yearId: string; variant: number; userId: string; gradesData: GradesInterface[] | null }) {
    const grade = gradesData?.find(g => g.id_year === yearId && g.var === variant && g.id_student === userId);
    return <>{grade?.grade || 0}</>;
}

function AverageGradeForStudent({ studentId, activeGivenAll, chaptersData }: { studentId: string; activeGivenAll: boolean; chaptersData: ChapterInterface[] | null }) {
    const grades = (chaptersData || []).map(chapter => {
        const { chaptersGradeData } = useDataChapterGrade(chapter.id, studentId);
        const grade = activeGivenAll ? chaptersGradeData?.grade_for_lesson_given_all : chaptersGradeData?.grade_for_lesson;
        return grade || 0;
    });
    let total = 0, count = 0;
    for (const g of grades) if (g > 0) { total += g; count++; }
    const avg = count > 0 ? Math.round(total / count) : 0;
    const avgAll = grades.length ? Math.round(grades.reduce((s, v) => s + v, 0) / grades.length) : 0;
    return <>{activeGivenAll ? avgAll : avg}</>;
}

function AverageYearGradeForStudent({ studentId, activeGivenAll, yearsData }: { studentId: string; activeGivenAll: boolean; yearsData: YearTestsInterface[] | null }) {
    const grades = (yearsData || []).map(year => {
        const { yearsGradeData } = useDataYearGrade(year.id, studentId);
        const grade = activeGivenAll ? yearsGradeData?.grade_for_test_given_all : yearsGradeData?.grade_for_test;
        return grade || 0;
    });
    let total = 0, count = 0;
    for (const g of grades) if (g > 0) { total += g; count++; }
    const avg = count > 0 ? Math.round(total / count) : 0;
    const avgAll = grades.length ? Math.round(grades.reduce((s, v) => s + v, 0) / grades.length) : 0;
    return <>{activeGivenAll ? avgAll : avg}</>;
}

// ======================
// Основной компонент
// ======================
export default function GroupsIdPage() {
    const params = useParams();
    const id = params.id as string;
    const { idUser } = useDataFromUrl();
    const { user } = useAuth();
    const router = useRouter();

    const { groupsData, loadingGroups } = useDataGroups(idUser);
    const [activeGivenAll, setActiveGivenAll] = useState(false);
    const [activeTab, setActiveTab] = useState<'homeworks' | 'chapters' | 'years'>('homeworks');

    const group = useMemo(() => groupsData?.find((g) => g.id === id), [groupsData, id]);
    const studentIds = useMemo(() => group?.id_student || [], [group?.id_student]);
    const { students } = useDataStudentsIds(studentIds);
    const { chaptersData } = useDataChapters();
    const { yearTestsData } = useDataYearTests();
    const { gradesData } = useDataAllGrades();
    const { deleteHomework } = useDeleteHomework();
    const [homeworks, setHomeworks] = useState<{ id_chapter: string; difficulty: string; id_year: string }[]>([]);

    // Режим удаления домашних заданий
    const [deleteMode, setDeleteMode] = useState(false);
    const [deleteConfirmIndex, setDeleteConfirmIndex] = useState<number | null>(null);

    // Состояния раскрытия для таблицы тем
    const [activeColumns, setActiveColumns] = useState<boolean[]>([]);
    const [activeColumnsGrade, setActiveColumnsGrade] = useState<boolean[][]>([]);
    const levels = ["A", "B"];

    // Состояния для таблицы годов
    const [activeColumnsYear, setActiveColumnsYear] = useState<boolean[]>([]);

    // Модальные окна
    const [showHomeworkInfo, setShowHomeworkInfo] = useState(false);
    const [selectedHomework, setSelectedHomework] = useState<{ id_chapter: string; difficulty: string; id_year: string; id?: string } | null>(null);
    const [showYearDetails, setShowYearDetails] = useState(false);
    const [yearDetailsData, setYearDetailsData] = useState<{ studentName: string; chapterName: string; level: string; difficulty: string; yearGrades: { year: string; grade: number }[] } | null>(null);

    const getChapterName = (chapterId: string) => chaptersData?.find(ch => ch.id === chapterId)?.name || chapterId;
    const getYearName = (yearId: string) => {
        const year = yearTestsData?.find(y => y.id === yearId);
        return year ? (year.type === "drt" ? "ДРТ " : "РТ ") + year.year : yearId;
    };
    const getDifficultyName = (difficulty: string) => {
        const diffMap: Record<string, string> = {
            "1": "Лёгкая (уровень 1)", "2": "Средняя (уровень 2)",
            "3": "Сложная (уровень 3)", "4": "Очень сложная (уровень 4)"
        };
        return diffMap[difficulty] || difficulty;
    };

    useEffect(() => {
        if (chaptersData) {
            setActiveColumns(new Array(chaptersData.length).fill(false));
            setActiveColumnsGrade(Array.from({ length: chaptersData.length }, () => new Array(levels.length).fill(false)));
        }
        if (yearTestsData) {
            setActiveColumnsYear(new Array(yearTestsData.length).fill(false));
        }
    }, [chaptersData, yearTestsData]);

    // Сброс режима удаления при смене вкладки
    useEffect(() => {
        setDeleteMode(false);
        setDeleteConfirmIndex(null);
    }, [activeTab]);

    useEffect(() => {
        if (group) {
            setHomeworks([...group.homeworks]);
        }
    }, [group]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && deleteMode) {
                setDeleteMode(false);
                setDeleteConfirmIndex(null);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [deleteMode]);

    const toggleColumnGrade = (chapterIndex: number, levelIndex: number) => {
        setActiveColumnsGrade(prev => {
            const newState = [...prev];
            newState[chapterIndex] = [...newState[chapterIndex]];
            newState[chapterIndex][levelIndex] = !newState[chapterIndex][levelIndex];
            return newState;
        });
    };

    const handleShowYearDetails = (student: any, chapter: ChapterInterface, level: string, difficulty: string, avgGrade: number) => {
        const yearGrades = (yearTestsData || []).map(year => ({
            year: getYearName(year.id),
            grade: getGradeByDifficultyAndYear(gradesData, chapter.id, difficulty, year.id, student.id)
        }));
        setYearDetailsData({
            studentName: student.name,
            chapterName: chapter.name,
            level,
            difficulty: getDifficultyName(difficulty),
            yearGrades
        });
        setShowYearDetails(true);
    };

    const handleDeleteHomework = async (index: number) => {
        if (deleteConfirmIndex === index) {
            const success = await deleteHomework(group!.id, index);
            if (success) {
                // Удаляем из локального состояния
                setHomeworks(prev => {
                    const updated = [...prev];
                    updated.splice(index, 1);
                    return updated;
                });
            }
            setDeleteConfirmIndex(null);
        } else {
            setDeleteConfirmIndex(index);
        }
    };

    const toggleDeleteMode = () => {
        setDeleteMode(prev => {
            if (prev) {
                // При выходе из режима сбрасываем подтверждение
                setDeleteConfirmIndex(null);
            }
            return !prev;
        });
    };

    const tableContainerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                deleteMode &&
                tableContainerRef.current &&
                !tableContainerRef.current.contains(event.target as Node)
            ) {
                setDeleteMode(false);
                setDeleteConfirmIndex(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [deleteMode]);

    if (!user || loadingGroups) {
        return (<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100"><div className="text-center text-gray-600 text-xl">Загрузка...</div></div>);
    }
    if (!group) {
        return (<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100"><div className="text-center text-gray-600 text-xl">Группа не найдена</div></div>);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />
            <div className="pt-24 pb-12 px-4 sm:px-6">
                <div className="max-w-7xl mx-auto">
                    {/* Карточка группы */}
                    <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-white/30 mb-8">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                                    <Users className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-800">Группа {group.name}</h1>
                                    {group.description && <p className="text-gray-600 mt-1">{group.description}</p>}
                                </div>
                            </div>
                            <div className="flex gap-4 bg-white/50 backdrop-blur-sm p-1 rounded-xl">
                                <button onClick={() => setActiveGivenAll(false)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!activeGivenAll ? "bg-purple-600 text-white shadow-md" : "text-gray-600 hover:bg-white/50"}`}>Только пройденные</button>
                                <button onClick={() => setActiveGivenAll(true)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeGivenAll ? "bg-purple-600 text-white shadow-md" : "text-gray-600 hover:bg-white/50"}`}>Все задания</button>
                            </div>
                        </div>
                    </div>

                    {/* Вкладки */}
                    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-1 mb-6 flex gap-2 w-fit">
                        <button onClick={() => setActiveTab('homeworks')} className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'homeworks' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-700 hover:bg-white/50'}`}>Домашние задания</button>
                        <button onClick={() => setActiveTab('chapters')} className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'chapters' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-700 hover:bg-white/50'}`}>Темы</button>
                        <button onClick={() => setActiveTab('years')} className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'years' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-700 hover:bg-white/50'}`}>Год</button>
                    </div>

                    {activeTab === 'homeworks' && (
                        <>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-purple-600" /> Домашние задания
                                </h2>
                                <div className="flex gap-2">
                                    {user?.role === "teacher" && (
                                        <button onClick={toggleDeleteMode} className={`...`}>
                                            <Trash2 className="w-4 h-4" />
                                            {deleteMode ? "Отменить" : "Удалить задания"}
                                        </button>
                                    )}
                                    <Link href={`/groups/${id}/homework`} className="...">
                                        <PlusCircle className="w-4 h-4" /> Добавить задание
                                    </Link>
                                </div>
                            </div>
                            <HomeworkTable
                                students={students}
                                homeworks={homeworks}
                                gradesData={gradesData}
                                activeGivenAll={activeGivenAll}
                                getHomeworkGrade={getHomeworkGrade}
                                getAverageHomeworkGrade={getAverageHomeworkGrade}
                                getChapterName={getChapterName}
                                getYearName={getYearName}
                                getDifficultyName={getDifficultyName}
                                deleteMode={deleteMode}
                                deleteConfirmIndex={deleteConfirmIndex}
                                onDeleteHomework={handleDeleteHomework}
                                onShowHomeworkInfo={(hw) => { setSelectedHomework(hw); setShowHomeworkInfo(true); }}
                                groupId={id}
                            />
                        </>
                    )}

                    {activeTab === 'chapters' && (
                        <>
                            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-purple-600" /> По всем темам
                            </h2>
                            <ChaptersTable
                                students={students}
                                chaptersData={chaptersData}
                                yearTestsData={yearTestsData}
                                gradesData={gradesData}
                                activeGivenAll={activeGivenAll}
                                activeColumns={activeColumns}
                                activeColumnsGrade={activeColumnsGrade}
                                toggleColumn={(i) => setActiveColumns(prev => { const newState = [...prev]; newState[i] = !newState[i]; return newState; })}
                                toggleLevel={(i, lvlIdx) => toggleColumnGrade(i, lvlIdx)}
                                onShowYearDetails={handleShowYearDetails}
                            />
                        </>
                    )}

                    {activeTab === 'years' && (
                        <>
                            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-purple-600" /> По всем годам
                            </h2>
                            <YearsTable
                                students={students}
                                yearTestsData={yearTestsData}
                                gradesData={gradesData}
                                activeGivenAll={activeGivenAll}
                                activeColumnsYear={activeColumnsYear}
                                toggleYear={(i) => setActiveColumnsYear(prev => { const newState = [...prev]; newState[i] = !newState[i]; return newState; })}
                                getYearName={getYearName}
                            />
                        </>
                    )}
                </div>
            </div>


            <div className="flex justify-center mb-10">
                <Link href={`/groups/${id}/application`} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-xl shadow-md transition"><Send className="w-4 h-4" /> Отправить заявку ученику для добавления в группу</Link>
            </div>

            {/* Модальное окно информации о домашнем задании */}
            {showHomeworkInfo && selectedHomework && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold text-gray-800">Информация о задании</h3><button onClick={() => setShowHomeworkInfo(false)} className="text-gray-500 hover:text-gray-700"><X className="w-5 h-5" /></button></div>
                        <div className="space-y-3">
                            <div><span className="font-semibold text-gray-700">Название главы:</span><p className="text-gray-600">{getChapterName(selectedHomework.id_chapter)}</p></div>
                            <div><span className="font-semibold text-gray-700">Год:</span><p className="text-gray-600">{getYearName(selectedHomework.id_year)}</p></div>
                            <div><span className="font-semibold text-gray-700">Сложность:</span><p className="text-gray-600">{getDifficultyName(selectedHomework.difficulty)}</p></div>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно с оценками по годам для уровня сложности */}
            {showYearDetails && yearDetailsData && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold text-gray-800">Оценки по годам</h3><button onClick={() => setShowYearDetails(false)} className="text-gray-500 hover:text-gray-700"><X className="w-5 h-5" /></button></div>
                        <div className="space-y-2 mb-4">
                            <p><span className="font-semibold">Ученик:</span> {yearDetailsData.studentName}</p>
                            <p><span className="font-semibold">Глава:</span> {yearDetailsData.chapterName}</p>
                            <p><span className="font-semibold">Часть:</span> {yearDetailsData.level}</p>
                            <p><span className="font-semibold">Сложность:</span> {yearDetailsData.difficulty}</p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full border-collapse">
                                <thead><tr className="bg-purple-100"><th className="px-3 py-2 text-left">Год</th><th className="px-3 py-2 text-center">Оценка</th></tr></thead>
                                <tbody>{yearDetailsData.yearGrades.map((yg, idx) => (<tr key={idx} className="border-t"><td className="px-3 py-2">{yg.year}</td><td className="px-3 py-2 text-center font-bold text-purple-700">{yg.grade}</td></tr>))}</tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}