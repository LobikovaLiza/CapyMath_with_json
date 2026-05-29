import { ForumAnswersInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataForumAnswers(id: string) {

    const [forumAnswersData, setForumAnswersData] = useState<ForumAnswersInterface[] | null>(null)
    const [loadingForumAnswers, setloadingForumAnswers] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/ForumAnswers?id_message=${id}`)
            .then((response) => response.json())
            .then((data: ForumAnswersInterface[]) => {
                setForumAnswersData(data);
                setloadingForumAnswers(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setloadingForumAnswers(false);
            });
    }, [])

    return {
        forumAnswersData,
        loadingForumAnswers,
    }
}