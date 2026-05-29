export function useRangColor(rank: string) {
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

}