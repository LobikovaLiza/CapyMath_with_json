import { AvatarInterface } from "@/app/lib/interface";
import { useEffect, useState } from "react";

export function useDataAvatars() {

    const [avatarsData, setAvatarsData] = useState<AvatarInterface[] | null>(null)
    const [loadingAvatars, setloadingAvatars] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3001/Avatars`)
            .then((response) => response.json())
            .then((data: AvatarInterface[]) => {
                setAvatarsData(data);
                setloadingAvatars(false);
            })
            .catch((error) => {
                console.error("Ошибка:", error);
                setloadingAvatars(false);
            });
    }, [])
    return {
        avatarsData,
        loadingAvatars,
    }
}