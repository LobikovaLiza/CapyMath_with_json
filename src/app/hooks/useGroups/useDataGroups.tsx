import { GroupsInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataGroups(id: string) {
    const [groupsData, setGroupsData] = useState<GroupsInterface[] | null>(null);
    const [loadingGroups, setLoadingGroups] = useState(true);

    useEffect(() => {
        if (!id) {
            setGroupsData(null);
            setLoadingGroups(false);
            return;
        }

        setLoadingGroups(true);

        fetch(`http://localhost:3001/Groups?id_teacher=${id}`)
            .then((response) => response.json())
            .then((data: GroupsInterface[]) => {
                setGroupsData(data);
                setLoadingGroups(false);
            })
            .catch((error) => {
                console.error("Ошибка загрузки групп:", error);
                setGroupsData(null);
                setLoadingGroups(false);
            });
    }, [id]);

    return {
        groupsData,
        loadingGroups,
    };
}