"use client";
import { GradesInterface, YearTestsInterface } from "@/app/lib/interface";
import StudentNameCell from "./StudentNameCell";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Fragment, JSX } from "react";
import { useDataYearGrade } from "@/app/hooks/useGrade/useDataYearGrade";

function GradeForYearCell({ yearId, userId, activeGivenAll }: { yearId: string; userId: string; activeGivenAll: boolean }) {
    const { yearsGradeData } = useDataYearGrade(yearId, userId);
    return <>{activeGivenAll ? (yearsGradeData?.grade_for_test_given_all || 0) : (yearsGradeData?.grade_for_test || 0)}</>;
}
function GradeForVariantCell({ yearId, variant, userId, gradesData }: { yearId: string; variant: number; userId: string; gradesData: GradesInterface[] | null }) {
    const grade = gradesData?.find(g => g.id_year === yearId && g.var === variant && g.id_student === userId);
    return <>{grade?.grade || 0}</>;
}

interface YearsTableProps {
    students: any[];
    yearTestsData: YearTestsInterface[] | null;
    gradesData: GradesInterface[] | null;
    activeGivenAll: boolean;
    activeColumnsYear: boolean[];
    toggleYear: (index: number) => void;
    getYearName: (id: string) => string;
}

export default function YearsTable({
    students,
    yearTestsData,
    gradesData,
    activeGivenAll,
    activeColumnsYear,
    toggleYear,
    getYearName,
}: YearsTableProps) {
    return (
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6">
            <div className="overflow-x-auto">
                <table className="min-w-full border-collapse table-auto">
                    <thead>
                        <tr className="bg-purple-100/50">
                            <th className="px-2 py-2 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">№</th>
                            <th className="px-2 py-2 text-left text-sm font-semibold text-gray-700 whitespace-nowrap">Имя</th>
                            {yearTestsData?.map((year, i) => (
                                <Fragment key={i}>
                                    <th className="px-2 py-2 text-center text-sm font-semibold text-gray-700 cursor-pointer whitespace-nowrap" onClick={() => toggleYear(i)}>
                                        <div className="flex items-center justify-center gap-1">{getYearName(year.id)}{activeColumnsYear[i] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</div>
                                    </th>
                                    {activeColumnsYear[i] && Array.from({ length: year.number_options }).map((_, opt) => (
                                        <th key={opt} className="px-2 py-2 text-center text-sm font-semibold bg-blue-50 whitespace-nowrap">Вариант {opt + 1}</th>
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
                                {yearTestsData?.map((year, i) => {
                                    const cells: JSX.Element[] = [];
                                    cells.push(<td key={`${i}-main`} className="px-2 py-2 text-center whitespace-nowrap"><GradeForYearCell yearId={year.id} userId={student.id} activeGivenAll={activeGivenAll} /></td>);
                                    if (activeColumnsYear[i]) {
                                        for (let v = 1; v <= year.number_options; v++) {
                                            cells.push(<td key={`${i}-var-${v}`} className="px-2 py-2 text-center bg-blue-50/50 whitespace-nowrap"><GradeForVariantCell yearId={year.id} variant={v} userId={student.id} gradesData={gradesData} /></td>);
                                        }
                                    }
                                    return cells;
                                })}
                                <td className="px-2 py-2 text-center font-semibold whitespace-nowrap">
                                    {(() => {
                                        const grades = (yearTestsData || []).map(year => {
                                            const { yearsGradeData } = useDataYearGrade(year.id, student.id);
                                            const grade = activeGivenAll ? yearsGradeData?.grade_for_test_given_all : yearsGradeData?.grade_for_test;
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