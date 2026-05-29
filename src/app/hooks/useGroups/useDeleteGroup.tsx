// app/hooks/useGroups/useDeleteGroup.ts
import { useState } from "react";

export function useDeleteGroup() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const deleteGroup = async (groupId: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:3001/Groups/${groupId}`, {
                method: "DELETE",
            });
            if (!response.ok) throw new Error("Ошибка удаления группы");
            setLoading(false);
            return true;
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
            return false;
        }
    };

    return { deleteGroup, loading, error };
}