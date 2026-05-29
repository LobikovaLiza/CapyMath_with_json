import { GradesInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataAllGrades() {

    const [gradesData, setGradesStudentData] = useState<GradesInterface[] | null>(null)
    const [loadingGrades, setloadingGradesData] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/Grades`)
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
        gradesData,
        loadingGrades,
    }
}