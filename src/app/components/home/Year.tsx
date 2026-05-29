import { useAuth } from "@/app/context/AuthContext";
import { useDataGrades } from "@/app/hooks/useGrade/useDataGrades";
import { useDataYearGrade } from "@/app/hooks/useGrade/useDataYearGrade";
import { YearTestsInterface } from "@/app/lib/interface";
import Link from "next/link";
import { Calendar, FileText, CheckCircle } from "lucide-react";

interface YearProps {
    year: YearTestsInterface;
    activeGivenAll: boolean;
}

export default function Year({ year, activeGivenAll }: YearProps) {
    const { user } = useAuth();
    const { gradesStudentData } = useDataGrades(user?.id);
    const { yearsGradeData } = useDataYearGrade(year.id, user?.id);

    // Функция получения оценки за конкретный вариант
    function handleGrade(varNumber: number): string | number {
        const gradeEntry = gradesStudentData?.find(
            (grade) => grade.var === varNumber && grade.id_year === year.id
        );
        return gradeEntry?.grade?.toFixed(0) || "—";
    }

    const overallGrade = activeGivenAll
        ? yearsGradeData?.grade_for_test_given_all || "—"
        : yearsGradeData?.grade_for_test || "—";

    const yearName = (year.type === "drt" ? "ДРТ " : "РТ ") + year.year;

    return (
        <div className="mb-6">
            {/* Заголовок года */}
            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-2xl border border-white/40 shadow-lg overflow-hidden">
                <div className="flex items-center justify-between p-4 md:p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                            <Calendar className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800">{yearName}</h3>
                    </div>

                    {user?.role === "student" && (
                        <div className="flex items-center gap-2">
                            <div className="bg-white/60 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/50 shadow-sm">
                                <span className="text-sm text-gray-500">Общая оценка</span>
                                <span className="ml-2 text-2xl font-bold text-purple-700">{overallGrade}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Варианты тестов */}
            <div className="mt-5">
                <h4 className="text-sm font-medium text-gray-500 mb-4 flex items-center gap-2 px-1">
                    <FileText className="w-4 h-4" />
                    Выберите вариант
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {Array.from({ length: year.number_options }).map((_, i) => {
                        const varNumber = i + 1;
                        const grade = user?.role === "student" ? handleGrade(varNumber) : null;
                        const hasGrade = grade !== "—" && grade !== "x";
                        return (
                            <Link
                                key={i}
                                href={`/classes?id_year=${year.id}&var=${varNumber}&type=year`}
                                className="group"
                            >
                                <div
                                    className={`
                                        relative rounded-xl p-4 transition-all duration-200 shadow-sm border
                                        ${user?.role === "student"
                                            ? hasGrade
                                                ? "bg-gradient-to-br from-green-400 to-emerald-500 text-white border-green-300"
                                                : "bg-white/60 backdrop-blur-sm text-gray-700 border-white/40 hover:bg-white/80"
                                            : "bg-purple-100/80 text-purple-700 border-purple-200/50 hover:bg-purple-200/80"
                                        }
                                        hover:scale-105 hover:shadow-md
                                    `}
                                >
                                    <div className="flex flex-col items-center text-center">
                                        <span className="text-lg font-semibold">Вариант {varNumber}</span>
                                        {user?.role === "student" && (
                                            <span className={`text-sm font-medium mt-1 ${hasGrade ? "text-white/90" : "text-purple-600"}`}>
                                                оценка: {grade}
                                            </span>
                                        )}
                                    </div>
                                    {user?.role === "student" && hasGrade && (
                                        <CheckCircle className="absolute -top-1 -right-1 w-4 h-4 text-white bg-green-500 rounded-full p-0.5" />
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}