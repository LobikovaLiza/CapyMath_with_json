import { ForumMessagesInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataForumMessage(id: string) {

    const [forumMessageData, setForumMessageData] = useState<ForumMessagesInterface | null>(null)
    const [loadingForumMessages, setloadingForumMessages] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/ForumMessages/${id}`)
            .then((response) => response.json())
            .then((data: ForumMessagesInterface) => {
                setForumMessageData(data);
                setloadingForumMessages(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setloadingForumMessages(false);
            });
    }, [id])

    return {
        forumMessageData,
        loadingForumMessages,
    }
}