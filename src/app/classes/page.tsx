"use client";

import { useEffect, useState } from "react";
import useDataFromUrl from "../hooks/useURL/useDataFromUrl";
import { TasksInterface } from "../lib/interface";
import TestsPage from "../components/classses/TestsPage";
import ResultPage from "../components/classses/ResultPage";
import { useAuth } from "../context/AuthContext";
import TeacherTestPage from "../components/classses/TeacherTestPage";
import { useDataTasks } from "../hooks/useTasks/useDataTask";
import HeadPage from "../components/header/HeadPage";
import useUpdateGradesForChapter from "../hooks/useGrade/useUpdateGradesForChapter";
import useUpdateGradesForYear from "../hooks/useGrade/useUpdateGradesForYear";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Classes() {
    const router = useRouter();
    const { idChapter, difficulty, idYear, type, varNumber } = useDataFromUrl();
    const { tasksData, loadingTasks } = useDataTasks(idChapter, difficulty, idYear, type);
    const { user } = useAuth();
    const { updateGradeForChapter } = useUpdateGradesForChapter();
    const { updateGradeForYear } = useUpdateGradesForYear();

    const [autoGradeApplied, setAutoGradeApplied] = useState(false);
    const [task, setTask] = useState<TasksInterface[]>([]);
    const [result, setResult] = useState<boolean[]>([]);
    const [isResult, setIsResult] = useState<boolean>(false);
    const [isGenerator, setIsGenerator] = useState<boolean>(false);
    const [yourAnswer, setYourAnswer] = useState<string[]>([]);

    useEffect(() => {
        if (tasksData && tasksData.length > 0) {
            setTask([...tasksData]);
        }
    }, [tasksData]);

    const handleRegenerateTasks = (newTasks: TasksInterface[]) => {
        setTask(newTasks);
    };

    // Авто-выставление оценки 10, если нет заданий
    useEffect(() => {
        if (!user || loadingTasks || autoGradeApplied) return;

        if (tasksData !== null && tasksData.length === 0) {
            const applyGrade = async () => {
                try {
                    if (type === "chapter") {
                        await updateGradeForChapter(
                            user.id,
                            idChapter,
                            difficulty,
                            idYear,
                            10
                        );
                    } else if (type === "year") {
                        // предположим, что для года функция updateGradeForYear принимает (userId, idYear, grade)
                        // await updateGradeForYear(user.id, idYear, 10);
                    }
                    setAutoGradeApplied(true);
                    // Перенаправление на главную через 2 секунды
                    setTimeout(() => {
                        router.push("/");
                    }, 3000);
                } catch (error) {
                    console.error("Ошибка при авто-выставлении оценки:", error);
                }
            };
            applyGrade();
        }
    }, [tasksData, loadingTasks, user, type, idChapter, difficulty, idYear, autoGradeApplied, updateGradeForChapter]);

    if (loadingTasks) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка заданий...</span>
                </div>
            </div>
        );
    }

    // Показываем сообщение и информацию о выставленной оценке
    if (tasksData?.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="text-center text-gray-500 text-xl bg-white/70 backdrop-blur-xl rounded-2xl p-8 max-w-md">
                    <p>Нет доступных заданий для выбранных параметров.</p>
                    {autoGradeApplied && (
                        <p className="mt-4 text-green-600 font-semibold">
                            ✅ Оценка 10 автоматически зачислена.
                        </p>
                    )}
                    <p className="mt-4 text-sm">Перенаправление на главную...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <HeadPage />

            {user?.role === "student" ? (
                isResult ? (
                    <ResultPage
                        varNumber={varNumber}
                        task={task}
                        type={type}
                        idChapter={idChapter}
                        idYear={idYear}
                        difficulty={difficulty}
                        result={result}
                        IsGenerator={isGenerator}
                        your_answer={yourAnswer}
                        setTask={setTask}
                        setIsGenerator={setIsGenerator}
                        setIsResult={setIsResult}
                    />
                ) : (
                    <TestsPage
                        task={task}
                        type={type}
                        idChapter={idChapter}
                        idYear={idYear}
                        difficulty={difficulty}
                        setResult={setResult}
                        setIsResult={setIsResult}
                        setYourAnswer={setYourAnswer}
                    />
                )
            ) : (
                <TeacherTestPage
                    task={task}
                    type={type}
                    idChapter={idChapter}
                    idYear={idYear}
                    difficulty={difficulty}
                    onRegenerate={handleRegenerateTasks}
                />
            )}
        </div>
    );
}