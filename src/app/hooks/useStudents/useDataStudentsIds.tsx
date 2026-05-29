import { StudentInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataStudentsIds(ids: string[]) {
    const [students, setStudents] = useState<StudentInterface[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        if (!ids || ids.length === 0) {
            setStudents([]);
            setLoading(false);
            return;
        }

        const fetchStudents = async () => {
            try {
                const promises = ids.map(id =>
                    fetch(`http://localhost:3001/Students/${id}`)
                        .then(response => {
                            if (!response.ok) {
                                throw new Error(`Student ${id} not found`);
                            }
                            return response.json();
                        })
                        .catch(error => {
                            console.error(`Error loading student ${id}:`, error);
                            return null;
                        })
                );

                const results = await Promise.all(promises);

                const validStudents = results.filter(
                    (student): student is StudentInterface =>
                        student !== null && student.id && student.name
                );

                setStudents(validStudents);
            } catch (error) {
                console.error("Error loading students:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStudents();
    }, [ids]);

    useEffect(() => {
        console.log("Students state updated:", students);
    }, [students]);

    return { students, loading };
}