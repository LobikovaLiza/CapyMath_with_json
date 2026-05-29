import { ForumMessagesInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataForumMessages() {

    const [forumMessagesData, setForumMessagesData] = useState<ForumMessagesInterface[] | null>(null)
    const [loadingForumMessages, setloadingForumMessages] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/ForumMessages`)
            .then((response) => response.json())
            .then((data: ForumMessagesInterface[]) => {
                setForumMessagesData(data);
                setloadingForumMessages(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setloadingForumMessages(false);
            });
    }, [])

    return {
        forumMessagesData,
        loadingForumMessages,
    }
}