export function useNewAvatar() {
    const newAvatar = async (
        userId: string,
        role: string,
        avatarName: string
    ): Promise<{ success: boolean; updatedUser?: any }> => {

        const usersCheckResponse = await fetch(`http://localhost:3001/${role}/${userId}`);

        if (!usersCheckResponse.ok) {
            throw new Error(`Ошибка при получении данных`);
        }

        const existingUser = await usersCheckResponse.json();
        const updatedUser = { ...existingUser, avatar: avatarName };
        const response = await fetch(`http://localhost:3001/${role}/${userId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedUser)
        });

        if (!response.ok) {
            throw new Error('Ошибка при обновлении имени');
        }

        const result = await response.json();

        return { success: true, updatedUser: result };
    }

    return { newAvatar };
}