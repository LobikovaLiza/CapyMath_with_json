import { TeacherInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataTeacher() {

    const [teacherData, setTeacherData] = useState<TeacherInterface[] | null>(null);
    const [loadingTeacher, setLoadingTeacher] = useState(true);

    useEffect(() => {

        fetch(`http://localhost:3001/Teachers`)
            .then((response) => response.json())
            .then((data: TeacherInterface[]) => {
                setTeacherData(data);
                setLoadingTeacher(false);
            })
            .catch((error) => {
                console.error("Ошибка загрузки групп:", error);
            });
    }, []);

    return {
        teacherData,
        loadingTeacher,
    };
}