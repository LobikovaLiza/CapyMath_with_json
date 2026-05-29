"use client";
import { GradesInterface, ChapterInterface, YearTestsInterface } from "@/app/lib/interface";
import StudentNameCell from "./StudentNameCell";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Fragment } from "react";
import { useDataChapterGrade } from "@/app/hooks/useGrade/useDataChapterGrade";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";

// Вспомогательные компоненты ячеек оценок (можно вынести отдельно)
function GradeForLessonCell({ chapterId, userId, activeGivenAll }: { chapterId: string; userId: string; activeGivenAll: boolean }) {
    const { chaptersGradeData } = useDataChapterGrade(chapterId, userId);
    return <>{activeGivenAll ? (chaptersGradeData?.grade_for_lesson_given_all || 0) : (chaptersGradeData?.grade_for_lesson || 0)}</>;
}
function GradeForLevelCell({ chapterId, userId, level, activeGivenAll }: { chapterId: string; userId: string; level: string; activeGivenAll: boolean }) {
    const { chaptersGradeData } = useDataChapterGrade(chapterId, userId);
    const grade = chaptersGradeData?.lessons_info.find(g => g.id === level);
    return <>{activeGivenAll ? (grade?.grade_for_level_given_all || 0) : (grade?.grade_for_level || 0)}</>;
}
function getAverageGradeForDifficulty(gradesData: GradesInterface[] | null, chapterId: string, difficulty: string, studentId: string) {
    if (!gradesData) return 0;
    const relevant = gradesData.filter(g => g.id_chapter === chapterId && g.difficulty === difficulty && g.id_student === studentId && g.var === null);
    if (relevant.length === 0) return 0;
    const total = relevant.reduce((sum, g) => sum + (g.grade || 0), 0);
    return Math.round(total / relevant.length);
}

interface ChaptersTableProps {
    students: any[];
    chaptersData: ChapterInterface[] | null;
    yearTestsData: YearTestsInterface[] | null;
    gradesData: GradesInterface[] | null;
    activeGivenAll: boolean;
    activeColumns: boolean[];
    activeColumnsGrade: boolean[][];
    toggleColumn: (chapterIndex: number) => void;
    toggleLevel: (chapterIndex: number, levelIndex: number) => void;
    onShowYearDetails: (student: any, chapter: ChapterInterface, level: string, difficulty: string, avgGrade: number) => void;
}

export default function ChaptersTable({
    students,
    chaptersData,
    yearTestsData,
    gradesData,
    activeGivenAll,
    activeColumns,
    activeColumnsGrade,
    toggleColumn,
    toggleLevel,
    onShowYearDetails,
}: ChaptersTableProps) {
    const levels = ["A", "B"];

    return (
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6">
            <div className="overflow-x-auto">
                <table className="min-w-full border-collapse table-auto">
                    <thead>
                        <tr className="bg-purple-100/50">
                            <th className="px-2 py-2 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">№</th>
                            <th className="px-2 py-2 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">Имя</th>
                            {chaptersData?.map((chapter, i) => (
                                <Fragment key={i}>
                                    <th className="px-2 py-2 text-center text-sm font-semibold text-gray-700 cursor-pointer whitespace-nowrap" onClick={() => toggleColumn(i)}>
                                        <div className="flex items-center justify-center gap-1">{chapter.name}{activeColumns[i] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</div>
                                    </th>
                                    {activeColumns[i] && levels.map((level, idx) => (
                                        <Fragment key={level}>
                                            <th className="px-2 py-2 text-center text-sm font-semibold bg-blue-50 cursor-pointer whitespace-nowrap" onClick={() => toggleLevel(i, idx)}>Часть {level}</th>
                                            {activeColumnsGrade[i][idx] && (level === "A" ? ["1", "2"] : ["3", "4"]).map(sub => (
                                                <th key={sub} className="px-2 py-2 text-center text-sm font-semibold bg-blue-50 whitespace-nowrap">Уровень {sub}</th>
                                            ))}
                                        </Fragment>
                                    ))}
                                </Fragment>
                            ))}
                            <th className="px-2 py-2 text-center text-sm font-semibold text-gray-700 whitespace-nowrap">Среднее</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students?.map((student, idx) => (
                            <tr key={idx} className="border-t border-gray-200 hover:bg-white/50 transition">
                                <td className="px-2 py-2 text-gray-800 whitespace-nowrap">{idx + 1}</td>
                                <td className="px-2 py-2 whitespace-nowrap">
                                    <StudentNameCell student={student} />
                                </td>
                                {chaptersData?.map((chapter, i) => {
                                    const cells = [];
                                    cells.push(<td key={`${i}-grade`} className="px-2 py-2 text-center whitespace-nowrap"><GradeForLessonCell chapterId={chapter.id} userId={student.id} activeGivenAll={activeGivenAll} /></td>);
                                    if (activeColumns[i]) {
                                        for (const level of levels) {
                                            const lvlIdx = levels.indexOf(level);
                                            cells.push(<td key={`${i}-${level}`} className="px-2 py-2 text-center bg-blue-50/50 whitespace-nowrap"><GradeForLevelCell chapterId={chapter.id} userId={student.id} level={level} activeGivenAll={activeGivenAll} /></td>);
                                            if (activeColumnsGrade[i][lvlIdx]) {
                                                const subLevels = level === "A" ? ["1", "2"] : ["3", "4"];
                                                for (const sub of subLevels) {
                                                    const avgGrade = getAverageGradeForDifficulty(gradesData, chapter.id, sub, student.id);
                                                    cells.push(
                                                        <td key={`${i}-${level}-${sub}`} className="px-2 py-2 text-center bg-blue-50/50 whitespace-nowrap">
                                                            <button onClick={() => onShowYearDetails(student, chapter, level, sub, avgGrade)} className="hover:text-purple-600 underline">
                                                                {avgGrade}
                                                            </button>
                                                        </td>
                                                    );
                                                }
                                            }
                                        }
                                    }
                                    return cells;
                                })}
                                <td className="px-2 py-2 text-center font-semibold whitespace-nowrap">
                                    {/* Можно вынести AverageGradeForStudent как компонент, но для простоты оставлю inline */}
                                    {(() => {
                                        const grades = (chaptersData || []).map(ch => {
                                            const { chaptersGradeData } = useDataChapterGrade(ch.id, student.id);
                                            const grade = activeGivenAll ? chaptersGradeData?.grade_for_lesson_given_all : chaptersGradeData?.grade_for_lesson;
                                            return grade || 0;
                                        });
                                        let total = 0, count = 0;
                                        grades.forEach(g => { if (g > 0) { total += g; count++; } });
                                        const avg = count > 0 ? Math.round(total / count) : 0;
                                        const avgAll = grades.length ? Math.round(grades.reduce((s, v) => s + v, 0) / grades.length) : 0;
                                        return activeGivenAll ? avgAll : avg;
                                    })()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}