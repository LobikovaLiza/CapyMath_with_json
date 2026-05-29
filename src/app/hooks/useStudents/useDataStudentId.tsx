import { StudentInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataStudentId(id: string) {
    const [studentData, setStudentData] = useState<StudentInterface | null>(null);
    const [loadingStudent, setLoadingStudent] = useState<boolean>(true);

    useEffect(() => {
        fetch(`http://localhost:3001/Students/${id}`)
            .then((response) => response.json())
            .then((data: StudentInterface) => {
                if (Array.isArray(data) && data.length > 0) {
                    setStudentData(data);
                } else {
                    setStudentData(null);
                }
                setLoadingStudent(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setLoadingStudent(false);
            });
    }, []);

    return {
        studentData,
        loadingStudent,
    }

}