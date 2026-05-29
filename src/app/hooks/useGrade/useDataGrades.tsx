import { GradesInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataGrades(student_id: string) {

    const [gradesStudentData, setGradesStudentData] = useState<GradesInterface[] | null>(null)
    const [loadingGrades, setloadingGradesData] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/Grades?id_student=${student_id}`)
            .then((response) => response.json())
            .then((data: GradesInterface[]) => {
                setGradesStudentData(data);
                setloadingGradesData(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setloadingGradesData(false);
            });
    }, [])
    return {
        gradesStudentData,
        loadingGrades,
    }
}