import { GroupsInterface } from "@/app/lib/interface";
import { useRouter } from "next/navigation";

export // Упрощённый хук удаления (только PATCH, без refresh)
    function useDeleteHomework() {
    const deleteHomework = async (groupId: string, homeworkIndex: number): Promise<boolean> => {
        try {
            const res = await fetch(`http://localhost:3001/Groups/${groupId}`);
            if (!res.ok) throw new Error("Ошибка загрузки группы");
            const group: GroupsInterface = await res.json();

            const updatedHomeworks = [...group.homeworks];
            updatedHomeworks.splice(homeworkIndex, 1);

            const patchRes = await fetch(`http://localhost:3001/Groups/${groupId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...group, homeworks: updatedHomeworks })
            });
            if (!patchRes.ok) throw new Error("Ошибка удаления задания");
            return true;
        } catch (err) {
            console.error(err);
            return false;
        }
    };
    return { deleteHomework };
}