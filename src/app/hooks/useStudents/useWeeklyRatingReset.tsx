// hooks/useWeeklyRatingReset.ts
"use client";
import { useEffect, useCallback } from "react";
import { StudentInterface } from "@/app/lib/interface";
import { useAuth } from "@/app/context/AuthContext";

const RANKS = ["F", "E", "D", "C", "B", "A", "S", "L"];

function getNextRank(current: string): string {
    const idx = RANKS.indexOf(current);
    if (idx === -1 || idx >= RANKS.length - 1) return current;
    return RANKS[idx + 1];
}

export function useWeeklyRatingReset() {
    const { user, updateUser } = useAuth(); // ← теперь берём updateUser

    const checkAndReset = useCallback(async () => {
        const now = new Date();
        if (now.getDay() !== 0 || now.getHours() < 19) return;

        const lastResetStr = localStorage.getItem("lastWeeklyReset");
        const lastReset = lastResetStr ? new Date(lastResetStr) : null;
        if (lastReset) {
            if (
                lastReset.getFullYear() === now.getFullYear() &&
                lastReset.getMonth() === now.getMonth() &&
                lastReset.getDate() === now.getDate()
            ) {
                return;
            }
        }

        // 1. Получаем всех студентов
        const res = await fetch("http://localhost:3001/Students");
        if (!res.ok) throw new Error("Ошибка загрузки студентов");
        const allStudents: StudentInterface[] = await res.json();

        // 2. Группируем по рангу
        const byRank: Record<string, StudentInterface[]> = {};
        allStudents.forEach((s) => {
            const r = s.rang || "F";
            if (!byRank[r]) byRank[r] = [];
            byRank[r].push(s);
        });

        // 3. Определяем топ‑3 в каждой группе и повышаем
        const promotionUpdates: Promise<any>[] = [];
        for (const rank of Object.keys(byRank)) {
            const group = byRank[rank]
                .filter((s) => (s.weekly_cheack || 0) > 0)
                .sort((a, b) => (b.weekly_cheack || 0) - (a.weekly_cheack || 0))
                .slice(0, 3);

            for (const student of group) {
                const newRank = getNextRank(student.rang);
                if (newRank !== student.rang) {
                    promotionUpdates.push(
                        fetch(`http://localhost:3001/Students/${student.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ rang: newRank }),
                        })
                    );
                }
            }
        }

        // 4. Обнуляем weekly_cheack у всех
        const resetAll = allStudents.map((s) =>
            fetch(`http://localhost:3001/Students/${s.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ weekly_cheack: 0 }),
            })
        );

        await Promise.all([...promotionUpdates, ...resetAll]);

        // 5. Фиксируем время сброса
        localStorage.setItem("lastWeeklyReset", now.toISOString());

        // 6. Обновляем кэш текущего пользователя (если залогинен)
        if (user?.id) {
            const meRes = await fetch(`http://localhost:3001/Students/${user.id}`);
            if (meRes.ok) {
                const meData = await meRes.json();
                updateUser({
                    weekly_cheack: meData.weekly_cheack,
                    rang: meData.rang,
                });
            }
        }

        // 7. Оповещаем приложение о сбросе
        window.dispatchEvent(new Event("weeklyReset"));
    }, [user, updateUser]);

    useEffect(() => {
        checkAndReset();
        const interval = setInterval(checkAndReset, 60_000);
        return () => clearInterval(interval);
    }, [checkAndReset]);
}