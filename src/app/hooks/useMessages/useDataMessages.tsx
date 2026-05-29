import { MessagesInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataMessages(user_id: string, user_role: string) {
    const [messagesData, setMessagesData] = useState<MessagesInterface[] | null>(null);
    const [loadingMessages, setLoadingMessages] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/Messages?recipient_id=${user_id}&recipient_role=${user_role}`)
            .then((response) => response.json())
            .then((data: MessagesInterface[]) => {
                if (Array.isArray(data) && data.length > 0) {
                    setMessagesData(data);
                } else {
                    setMessagesData(null);
                }
                setLoadingMessages(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setLoadingMessages(false);
            });
    }, [user_role, user_id]);

    return {
        messagesData,
        setMessagesData,
        loadingMessages,
    }
}