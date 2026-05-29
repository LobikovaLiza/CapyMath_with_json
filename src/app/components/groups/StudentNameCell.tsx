"use client";
import { StudentInterface } from "@/app/lib/interface";

const getRankColor = (rank?: string) => {
    switch (rank) {
        case "F": return "border-gray-400 bg-gray-100 text-gray-700";
        case "E": return "border-gray-500 bg-gray-200 text-gray-800";
        case "D": return "border-violet-500 bg-violet-50 text-violet-700";
        case "C": return "border-blue-500 bg-blue-50 text-blue-700";
        case "B": return "border-emerald-500 bg-emerald-50 text-emerald-700";
        case "A": return "border-amber-500 bg-amber-50 text-amber-700";
        case "S": return "border-pink-500 bg-pink-50 text-pink-700";
        case "L": return "border-rose-500 bg-gradient-to-r from-rose-100 via-pink-100 to-purple-100 text-rose-700";
        default: return "border-gray-300 bg-gray-50 text-gray-600";
    }
};

export default function StudentNameCell({ student }: { student: StudentInterface }) {
    const rankClasses = getRankColor(student.rang);
    return (
        <div className="flex items-center gap-2 min-w-[120px]">
            <div className={`rounded-full border-2 ${rankClasses.split(" ")[0]}`}>
                <img
                    src={`/avatars/${student.avatar || "base.jpg"}`}
                    alt={student.name}
                    className="w-8 h-8 rounded-full object-cover"
                />
            </div>
            <div className="text-left">
                <div className="font-medium text-gray-800 text-sm leading-tight">{student.name}</div>
                {student.rang && (
                    <span className={`inline-block text-[10px] px-1.5 py-0.5 rounded-full border ${rankClasses}`}>
                        {student.rang}
                    </span>
                )}
            </div>
        </div>
    );
}