import { GroupsInterface, HomeworkItem, NewGroupsResult } from "@/app/lib/interface";

export function useNewHomework() {
    const newHomework = async (
        groupId: string,
        homeworkItems: HomeworkItem[]   // теперь массив объектов без id
    ): Promise<NewGroupsResult> => {
        // Получаем текущую группу
        const groupsCheckResponse = await fetch(`http://localhost:3001/Groups/${groupId}`);
        if (!groupsCheckResponse.ok) {
            throw new Error(`Ошибка при получении данных группы`);
        }
        const existingGroup: GroupsInterface = await groupsCheckResponse.json();

        // Формируем обновлённый объект группы:
        // к текущим заданиям добавляем новые (id сгенерирует сервер)
        const updatedGroup = {
            ...existingGroup,
            homeworks: [
                ...existingGroup.homeworks,
                ...homeworkItems,
            ],
        };

        // Отправляем изменения
        const newGroupsResponse = await fetch(`http://localhost:3001/Groups/${groupId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedGroup),
        });
        const newGroupsData: GroupsInterface = await newGroupsResponse.json();

        return {
            success: true,
            gropData: newGroupsData,
        };
    };

    return { newHomework };
}