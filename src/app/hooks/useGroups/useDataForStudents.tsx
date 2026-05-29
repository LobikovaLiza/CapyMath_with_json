import { GroupsInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export default function useDataGroupForStudents(id: string) {
    const [groupsData, setGroupsData] = useState<GroupsInterface[]>([]);
    const [loadingGroups, setLoadingGroups] = useState(true);

    useEffect(() => {
        if (!id) {
            setGroupsData([]);
            setLoadingGroups(false);
            return;
        }

        setLoadingGroups(true);

        fetch(`http://localhost:3001/Groups`)
            .then((response) => response.json())
            .then((datas: GroupsInterface[]) => {
                setGroupsData([])
                datas.map((data) => {
                    if (data.id_student.includes(id)) {
                        setGroupsData((old) => [...old, data]);
                    }
                })

                setLoadingGroups(false);
            })
            .catch((error) => {
                console.error("Ошибка загрузки групп:", error);
                setGroupsData([]);
                setLoadingGroups(false);
            });
    }, [id]);

    return {
        groupsData,
        loadingGroups,
    };
}