// app/hooks/useForum/useNewForumMessage.ts
"use client";

export function useNewForumMessage() {
    const newForumMessage = async (
        idUser: string,
        typeUser: string,
        isAnonim: boolean,
        type: string,
        name: string,
        description: string
    ) => {
        const messageData = {
            id_user: idUser,
            role_user: typeUser,
            is_anonim: isAnonim,
            type: type,
            name: name,
            description: description,
            like: [],
            dislike: [],
            date: new Date().toISOString(), // добавляем текущую дату
        };

        const newMessageResponse = await fetch(`http://localhost:3001/ForumMessages`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(messageData),
        });

        if (!newMessageResponse.ok) {
            const errorText = await newMessageResponse.text();
            throw new Error(`Ошибка при создании сообщения: ${newMessageResponse.status} - ${errorText}`);
        }

        return await newMessageResponse.json();
    };

    return { newForumMessage };
}