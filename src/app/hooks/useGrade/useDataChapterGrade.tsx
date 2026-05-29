import { ChapterGradeInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataChapterGrade(id_chapter: string, user_id: string) {
    const [chaptersGradeData, setChaptersGradeData] = useState<ChapterGradeInterface | null>(null);
    const [loadingChaptersGrade, setLoadingChaptersGrade] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/ChaptersGrade?student_id=${user_id}&chapter_id=${id_chapter}`)
            .then((response) => response.json())
            .then((data: ChapterGradeInterface[]) => {
                if (Array.isArray(data) && data.length > 0) {
                    setChaptersGradeData(data[0]);
                } else {
                    setChaptersGradeData(null);
                }
                setLoadingChaptersGrade(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setLoadingChaptersGrade(false);
            });
    }, [id_chapter, user_id]);

    return {
        chaptersGradeData,
        loadingChaptersGrade,
    }
}