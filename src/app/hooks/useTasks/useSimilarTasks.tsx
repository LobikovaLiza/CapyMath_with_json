import { TasksInterface } from "@/app/lib/interface";
import { useState } from "react";

export function useSimilarTasks() {
    const [similarTasks, setSimilarTasks] = useState<TasksInterface[]>([]);
    const [loadingSimilar, setLoadingSimilar] = useState(false);
    const [errorSimilar, setErrorSimilar] = useState<string | null>(null);

    const fetchSimilarTasks = async (
        topics: string[],
        difficulty: string,
        excludeYear: string,
        excludeId: string
    ) => {
        setLoadingSimilar(true);
        setErrorSimilar(null);
        try {
            const res = await fetch('/api/similar-tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topics, difficulty, excludeYear, excludeId }),
            });
            const data = await res.json();
            if (data.success) {
                setSimilarTasks(data.tasks);
            } else {
                setErrorSimilar(data.error || 'Ошибка загрузки похожих заданий');
                setSimilarTasks([]);
            }
        } catch (err) {
            setErrorSimilar(err instanceof Error ? err.message : 'Неизвестная ошибка');
            setSimilarTasks([]);
        } finally {
            setLoadingSimilar(false);
        }
    };

    return { similarTasks, loadingSimilar, errorSimilar, fetchSimilarTasks };
}