import { MessageResult, MessagesInterface } from "@/app/lib/interface";

export default function useDeleteMessage() {

    const deleteMessage = async (
        messageId: string,
    ): Promise<MessageResult> => {

        const deleteMessageResponse = await fetch(`http://localhost:3001/Messages/${messageId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            }
        })

        if (!deleteMessageResponse.ok) {
            const errorText = await deleteMessageResponse.text();
            throw new Error(`Ошибка при создании группы: ${errorText}`);
        }

        const deleteMessageData = await deleteMessageResponse.json()

        return {
            success: true,
            messageData: deleteMessageData
        }
    }

    return { deleteMessage };
}