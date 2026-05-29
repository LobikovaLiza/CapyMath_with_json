"use client";

import { MessageResult } from "@/app/lib/interface";


export function useSendMessage() {
    const sendMessage = async (
        recipient_id: string,
        recipient_role: string,
        sender_id: string,
        sender_name: string,
        sender_role: string,
        type: string
    ): Promise<MessageResult> => {


        const newSendMessageResponse = await fetch(`http://localhost:3001/Messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                recipient_id: recipient_id,
                recipient_role: recipient_role,
                sender_id: sender_id,
                sender_name: sender_name,
                sender_role: sender_role,
                type: type
            }),
        })

        if (!newSendMessageResponse.ok) {
            const errorText = await newSendMessageResponse.text();
            throw new Error(`Ошибка при создании группы: ${newSendMessageResponse.status} - ${errorText}`);
        }

        const newSendMessageData = await newSendMessageResponse.json()

        return {
            success: true,
            messageData: newSendMessageData
        }
    }

    return { sendMessage };
}