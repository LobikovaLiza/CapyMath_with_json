import { NewGroupsResult } from "@/app/lib/interface";
import bcrypt from "bcryptjs";

export function useNewPassword() {
    const newPassword = async (
        userId: string,
        role: string,
        new_password: string
    ): Promise<{ success: boolean; updatedUser?: any }> => {
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(new_password, salt);

        const usersCheckResponse = await fetch(`http://localhost:3001/${role}/${userId}`);

        if (!usersCheckResponse.ok) {
            throw new Error(`Ошибка при получении данных`);
        }

        const existingUser = await usersCheckResponse.json();
        const updatedUser = { ...existingUser, password: hashedPassword };
        const response = await fetch(`http://localhost:3001/${role}/${userId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedUser)
        })

        if (!response.ok) {
            throw new Error('Ошибка при обновлении пароля');
        }

        const result = await response.json();

        return { success: true, updatedUser: result }
    }

    return { newPassword };
}