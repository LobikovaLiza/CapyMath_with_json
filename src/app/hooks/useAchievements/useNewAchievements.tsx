"use client";

import { useAuth } from "@/app/context/AuthContext";
import { NewGroupsResult } from "@/app/lib/interface";

export function useNewAchievements() {
    const { updateUser } = useAuth(); // важно!

    const newAchievements = async (
        userId: string,
        new_achievements: string
    ): Promise<NewGroupsResult> => {
        // 1. Получаем актуальные данные пользователя
        const response = await fetch(`http://localhost:3001/Students/${userId}`);
        if (!response.ok) throw new Error('Ошибка при получении данных');
        const existingUser = await response.json();

        // 2. Формируем обновлённый массив достижений
        const updatedAchievements = [...(existingUser.achievements || []), new_achievements];

        // 3. Отправляем PATCH на сервер
        const patchResponse = await fetch(`http://localhost:3001/Students/${userId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...existingUser,
                achievements: updatedAchievements,
            }),
        });

        if (!patchResponse.ok) throw new Error('Ошибка при обновлении достижений');

        // 4. Сразу обновляем локальный кэш (AuthContext + localStorage)
        updateUser({ achievements: updatedAchievements });

        return { success: true };
    };

    return { newAchievements };
}