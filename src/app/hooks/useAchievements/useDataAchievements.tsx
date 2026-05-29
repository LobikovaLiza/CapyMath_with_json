import { AchievementInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataAchievements() {

    const [achievementsData, setAchievementsData] = useState<AchievementInterface[] | null>(null)
    const [loadingAchievements, setloadingAchievements] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/Achievements`)
            .then((response) => response.json())
            .then((data: AchievementInterface[]) => {
                setAchievementsData(data);
                setloadingAchievements(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setloadingAchievements(false);
            });
    }, [])
    return {
        achievementsData,
        loadingAchievements,
    }
}