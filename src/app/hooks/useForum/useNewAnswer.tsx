"use client";

export function useNewAnswer() {

    const newAnswer = async (
        idMessage: string,
        idUser: string,
        typeUser: string,
        isAnonim: boolean,
        text: string
    ) => {


        const newAnswersResponse = await fetch(`http://localhost:3001/ForumAnswers`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                "id_message": idMessage,
                "id_user": idUser,
                "role_user": typeUser,
                "is_anonim": isAnonim,
                "text": text,
                "like": [],
                "dislike": [],
                date: new Date().toISOString(),
            }),
        })

        if (!newAnswersResponse.ok) {
            const errorText = await newAnswersResponse.text();
            throw new Error(`Ошибка при создании группы: ${newAnswersResponse.status} - ${errorText}`);
        }

        const newAnswersData = await newAnswersResponse.json()

        return
    }

    return { newAnswer };
}