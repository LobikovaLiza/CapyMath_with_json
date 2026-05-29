"use client";

import { NewGroupsResult } from "../../lib/interface";


export function useNewGroups() {

    const newGroups = async (
        teacherId: string,
        nameGroup: string,
        description: string
    ): Promise<NewGroupsResult> => {


        const newGroupsResponse = await fetch(`http://localhost:3001/Groups`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id_teacher: teacherId,
                id_student: [],
                name: nameGroup,
                description: description,
                homeworks: []
            }),
        })

        if (!newGroupsResponse.ok) {
            const errorText = await newGroupsResponse.text();
            throw new Error(`Ошибка при создании группы: ${newGroupsResponse.status} - ${errorText}`);
        }

        const newGroupsData = await newGroupsResponse.json()

        return {
            success: true,
            gropData: newGroupsData
        }
    }

    return { newGroups };
}