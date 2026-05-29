import { ChapterInterface, YearTestsInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataChapters() {
    const [chaptersData, setChaptersData] = useState<ChapterInterface[] | null>(null);
    const [loadingChapter, setLoadingChapter] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/Chapters`)
            .then((response) => response.json())
            .then((data: ChapterInterface[]) => {
                setChaptersData(data);
                setLoadingChapter(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setLoadingChapter(false);
            });

    }, []);

    return {
        chaptersData, loadingChapter,
    };
}