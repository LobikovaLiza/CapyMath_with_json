import { YearTestsInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataYearTests() {
    const [yearTestsData, setYearTestsData] = useState<YearTestsInterface[] | null>(null);
    const [loadingYearTests, setLoadingYearTests] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/YearTests`)
            .then((response) => response.json())
            .then((data: YearTestsInterface[]) => {
                setYearTestsData(data);
                setLoadingYearTests(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setLoadingYearTests(false);
            });

    }, []);

    return {
        yearTestsData, loadingYearTests,
    };
}