import { GroupsInterface, NewGroupsResult, NewStudentGroupsResul } from "@/app/lib/interface";

export function useNewStudentGroups() {

    const newStudentGroups = async (
        groupId: string,
        studentId: string
    ): Promise<NewGroupsResult> => {

        const groupsCheckResponse = await fetch(`http://localhost:3001/Groups/${groupId}`);

        if (!groupsCheckResponse.ok) {
            throw new Error(`Ошибка при получении данных группы`);
        }
        const existingGroup = await groupsCheckResponse.json();
        let newGroupsResponse: Response
        let newGroupsData: GroupsInterface

        if (!existingGroup.id_student.includes(studentId)) {
            newGroupsResponse = await fetch(`http://localhost:3001/Groups/${groupId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...existingGroup,
                    id_student: [...existingGroup.id_student, studentId]
                })
            })
            newGroupsData = await newGroupsResponse.json()
        } else {
            newGroupsData = existingGroup
        }

        return {
            success: true,
            gropData: newGroupsData
        }
    }

    return { newStudentGroups };
}