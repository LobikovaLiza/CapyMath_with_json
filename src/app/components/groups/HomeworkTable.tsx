"use client";
import { GradesInterface } from "@/app/lib/interface";
import StudentNameCell from "./StudentNameCell";
import { Info, Trash2 } from "lucide-react";
import Link from "next/link";

interface HomeworkTableProps {
    students: any[];
    homeworks: { id_chapter: string; difficulty: string; id_year: string }[];
    gradesData: GradesInterface[] | null;
    activeGivenAll: boolean;
    getHomeworkGrade: (grades: GradesInterface[] | null, hw: any, studentId: string) => number;
    getAverageHomeworkGrade: (grades: GradesInterface[] | null, hws: any[], studentId: string, activeGivenAll: boolean) => number;
    getChapterName: (id: string) => string;
    getYearName: (id: string) => string;
    getDifficultyName: (diff: string) => string;
    deleteMode: boolean;
    deleteConfirmIndex: number | null;
    onDeleteHomework: (index: number) => void;
    onShowHomeworkInfo: (hw: any) => void;
    groupId: string;
}

export default function HomeworkTable({
    students,
    homeworks,
    gradesData,
    activeGivenAll,
    getHomeworkGrade,
    getAverageHomeworkGrade,
    getChapterName,
    getYearName,
    getDifficultyName,
    deleteMode,
    deleteConfirmIndex,
    onDeleteHomework,
    onShowHomeworkInfo,
    groupId,
}: HomeworkTableProps) {
    return (
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6">
            <div className="overflow-x-auto">
                <table className="min-w-full border-collapse table-auto">
                    <thead>
                        <tr className="bg-purple-100/50">
                            <th className="px-2 py-2 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">№</th>
                            <th className="px-2 py-2 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">Имя</th>
                            {homeworks.map((hw, i) => (
                                <th key={i} className="px-2 py-2 text-center">
                                    <div className="flex items-center justify-center gap-1 whitespace-nowrap">
                                        <span>{i + 1}</span>
                                        {!deleteMode ? (
                                            <button
                                                onClick={() => onShowHomeworkInfo(hw)}
                                                className="text-gray-500 hover:text-purple-600"
                                                title="Информация о задании"
                                            >
                                                <Info className="w-4 h-4" />
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => onDeleteHomework(i)}
                                                className={`${deleteConfirmIndex === i ? "text-red-600" : "text-gray-500 hover:text-red-600"}`}
                                                title={deleteConfirmIndex === i ? "Нажмите ещё раз для подтверждения" : "Удалить задание"}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </th>
                            ))}
                            <th className="px-2 py-2 text-center text-sm font-semibold text-gray-700 whitespace-nowrap">Среднее</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((student, idx) => (
                            <tr key={idx} className="border-t border-gray-200 hover:bg-white/50 transition">
                                <td className="px-2 py-2 text-gray-800 whitespace-nowrap">{idx + 1}</td>
                                <td className="px-2 py-2 whitespace-nowrap">
                                    <StudentNameCell student={student} />
                                </td>
                                {homeworks.map((hw, j) => (
                                    <td key={j} className="px-2 py-2 text-center whitespace-nowrap">
                                        {getHomeworkGrade(gradesData, hw, student.id)}
                                    </td>
                                ))}
                                <td className="px-2 py-2 text-center font-semibold whitespace-nowrap">
                                    {getAverageHomeworkGrade(gradesData, homeworks, student.id, activeGivenAll)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}