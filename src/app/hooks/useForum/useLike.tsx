import { ForumMessagesInterface } from "@/app/lib/interface";
import { useEffect } from "react";

export default function useLike() {
    const updateLike = async (
        id: string,
        userId: string,
        type: string,
        view: string
    ) => {
        const forumMessagesCheckResponse = await fetch(`http://localhost:3001/${view}/${id}`);

        if (!forumMessagesCheckResponse.ok) {
            throw new Error(`Ошибка при получении данных`);
        }
        const existingForumMessages = await forumMessagesCheckResponse.json();
        let newForumMessagessResponse: Response
        let newForumMessagessData: ForumMessagesInterface

        if (type === "new_like") {
            newForumMessagessResponse = await fetch(`http://localhost:3001/${view}/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...existingForumMessages,
                    like: [...existingForumMessages.like, userId]
                })
            })
        } else if (type === "new_dislike") {
            newForumMessagessResponse = await fetch(`http://localhost:3001/${view}/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...existingForumMessages,
                    dislike: [...existingForumMessages.dislike, userId]
                })
            })
        } else if (type === "delete_like") {
            newForumMessagessResponse = await fetch(`http://localhost:3001/${view}/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...existingForumMessages,
                    like: [...existingForumMessages.like.filter((item: string) => item != userId)]
                })
            })
        } else {
            newForumMessagessResponse = await fetch(`http://localhost:3001/${view}/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...existingForumMessages,
                    dislike: [...existingForumMessages.dislike.filter((item: string) => item != userId)]
                })
            })
        }

        newForumMessagessData = await newForumMessagessResponse.json()


        return
    }

    return { updateLike };
}