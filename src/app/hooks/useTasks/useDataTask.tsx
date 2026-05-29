import { TasksInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataTasks(idChapter: string, difficulty: string, idYear: string, type_id: string) {
    const [tasksData, setTasksData] = useState<TasksInterface[] | null>(null);
    const [loadingTasks, setLoadingTasks] = useState(true);

    useEffect(() => {
        if (!idYear) {
            setTasksData(null);
            setLoadingTasks(false);
            return;
        }

        setLoadingTasks(true);

        fetch(`http://localhost:3001/Tasks`)
            .then((response) => response.json())
            .then((data: TasksInterface[]) => {
                let result: TasksInterface[] = [];
                if (type_id === "chapter") {
                    const chapterNum = idChapter;
                    result = data?.filter((task) =>
                        task.topic.includes(chapterNum) &&
                        difficulty === task.difficulty &&
                        task.id_year === idYear
                    );
                } else {
                    result = data?.filter((task) => task.id_year === idYear);
                }
                setTasksData(result);
                setLoadingTasks(false);
            })
            .catch((error) => {
                console.error("Ошибка загрузки заданий:", error);
                setTasksData(null);
                setLoadingTasks(false);
            });
    }, [type_id, idChapter, difficulty, idYear]);

    return { tasksData, loadingTasks };
}