import { useState } from "react";
import { GroupsInterface } from "@/app/lib/interface";

export function useEditGroup() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const editGroup = async (groupId: string, data: Partial<GroupsInterface>) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:3001/Groups/${groupId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error("Ошибка обновления группы");
            const updated = await response.json();
            setLoading(false);
            return updated;
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
            return null;
        }
    };

    return { editGroup, loading, error };
}