import { TeacherInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataTeachersIds(ids: string[]) {
    const [teachers, setTeachers] = useState<TeacherInterface[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        if (!ids || ids.length === 0) {
            setTeachers([]);
            setLoading(false);
            return;
        }

        const fetchTeachers = async () => {
            try {
                const promises = ids.map(id =>
                    fetch(`http://localhost:3001/Teachers/${id}`)
                        .then(response => {
                            if (!response.ok) {
                                throw new Error(`Teacher ${id} not found`);
                            }
                            return response.json();
                        })
                        .catch(error => {
                            console.error(`Error loading teacher ${id}:`, error);
                            return null;
                        })
                );

                const results = await Promise.all(promises);

                const validTeachers = results.filter(
                    (teacher): teacher is TeacherInterface =>
                        teacher !== null && teacher.id && teacher.name
                );

                setTeachers(validTeachers);
            } catch (error) {
                console.error("Error loading teachers:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTeachers();
    }, [ids]);

    useEffect(() => {
        console.log("Teachers state updated:", teachers);
    }, [teachers]);

    return { teachers, loading };
}