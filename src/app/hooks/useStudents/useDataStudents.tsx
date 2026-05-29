import { StudentInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataStudents() {
    const [studentsData, setStudentsData] = useState<StudentInterface[] | null>(null);
    const [loadingStudent, setLoadingStudent] = useState<boolean>(true);

    useEffect(() => {
        fetch(`http://localhost:3001/Students`)
            .then((response) => response.json())
            .then((data: StudentInterface[]) => {
                if (Array.isArray(data) && data.length > 0) {
                    setStudentsData(data);
                } else {
                    setStudentsData(null);
                }
                setLoadingStudent(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setLoadingStudent(false);
            });
    }, []);

    return {
        studentsData,
        loadingStudent,
    }

}