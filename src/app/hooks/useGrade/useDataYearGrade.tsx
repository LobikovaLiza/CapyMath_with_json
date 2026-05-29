import { YearsGradeInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataYearGrade(id_year: string, student_id: string) {
    const [yearsGradeData, setYearsGradeData] = useState<YearsGradeInterface | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id_year || !student_id) {
            setLoading(false);
            return;
        }
        fetch(`http://localhost:3001/YearsGrade?id_year=${id_year}&id_student=${student_id}`)
            .then((res) => res.json())
            .then((data: YearsGradeInterface[]) => {
                setYearsGradeData(data[0] || null);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Ошибка загрузки YearGrade:", error);
                setLoading(false);
            });
    }, [id_year, student_id]);

    return { yearsGradeData, loading };
}