"use client";

import { useAuth } from "@/app/context/AuthContext";
import { useDataChapters } from "@/app/hooks/useLessons/useDataChapters";
import { useDataGrades } from "@/app/hooks/useGrade/useDataGrades";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";
import useUpdateGradesForChapter from "@/app/hooks/useGrade/useUpdateGradesForChapter";
import useUpdateGradesForYear from "@/app/hooks/useGrade/useUpdateGradesForYear";
import { TasksInterface } from "@/app/lib/interface";
import { useState, useMemo } from "react";
import { CheckCircle, XCircle, BookOpen, Calendar, Trophy, RefreshCw, Home, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import MathRenderer from "../math/MathRenderer";
import { useRouter } from "next/navigation";

// MathContent component (unchanged)
const MathContent = ({ text }: { text: string }) => {
    const regex = /(\$\$[^$]+\$\$|\$[^$]+\$)/g;
    const parts = text.split(regex);
    return parts.map((part, index) => {
        if (part.startsWith('$$') && part.endsWith('$$')) {
            const formula = part.slice(2, -2);
            return <MathRenderer key={index} formula={formula} displayMode={true} />;
        } else if (part.startsWith('$') && part.endsWith('$')) {
            const formula = part.slice(1, -1);
            return <MathRenderer key={index} formula={formula} displayMode={false} />;
        } else {
            const escaped = part.replace(/[&<>]/g, (m) => {
                if (m === '&') return '&amp;';
                if (m === '<') return '&lt;';
                if (m === '>') return '&gt;';
                return m;
            });
            return <span key={index} dangerouslySetInnerHTML={{ __html: escaped }} />;
        }
    });
};

interface ResultPageProps {
    task: TasksInterface[];
    type: string;               // "chapter" или "year"
    idChapter: string;          // id главы (если type=chapter)
    idYear: string;             // id года
    difficulty: string;         // сложность (только для chapter)
    varNumber?: number;         // номер варианта (только для year)
    result: boolean[];
    IsGenerator: boolean;
    your_answer: string[];
    setTask: React.Dispatch<React.SetStateAction<TasksInterface[]>>;
    setIsGenerator: React.Dispatch<React.SetStateAction<boolean>>;
    setIsResult: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function ResultPage({
    task,
    type,
    idChapter,
    idYear,
    difficulty,
    varNumber,
    result,
    IsGenerator,
    your_answer,
    setTask,
    setIsGenerator,
    setIsResult,
}: ResultPageProps) {
    const router = useRouter();
    const { updateGradeForChapter } = useUpdateGradesForChapter();
    const { updateGradeForYear } = useUpdateGradesForYear();
    const { user } = useAuth();
    const { gradesStudentData } = useDataGrades(user?.id);
    const { chaptersData, loadingChapter } = useDataChapters();
    const { yearTestsData, loadingYearTests } = useDataYearTests();

    const [generateSimilar, setGenerateSimilar] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isChecked, setIsChecked] = useState(() => new Array(task.length).fill(false));
    const [seeSolution, setSeeSolution] = useState<boolean[]>(() => new Array(task.length).fill(false));

    const correctCount = result.filter(Boolean).length;
    const totalCount = task.length;
    const percentGrade = Math.round((correctCount * 100) / totalCount);
    // Для главы: 10-балльная шкала (от 1 до 10)
    const grade10 = Math.min(10, Math.max(1, Math.ceil(percentGrade / 10)));

    const currentTopicName = useMemo(() => {
        if (type !== "chapter") return null;
        const chapter = chaptersData?.find(ch => ch.id == idChapter);
        return chapter?.name || "Тема не найдена";
    }, [type, idChapter, chaptersData]);

    const currentYearInfo = useMemo(() => {
        return yearTestsData?.find(y => y.id === idYear) || null;
    }, [idYear, yearTestsData]);

    const getQuestionType = (current: TasksInterface) => {
        if (!current.options || current.options.length === 0) return "text";
        if (current.answer?.startsWith('[') && current.answer?.endsWith(']')) return "multiple_choice";
        return "answer_choice";
    };

    const formatCorrectAnswer = (taskItem: TasksInterface) => {
        const qType = getQuestionType(taskItem);
        if (qType === "multiple_choice") {
            try {
                const indexes = JSON.parse(taskItem.answer);
                return `Варианты: ${indexes.join(", ")}`;
            } catch {
                return taskItem.answer;
            }
        } else if (qType === "answer_choice") {
            const idx = parseInt(taskItem.answer);
            const option = taskItem.options?.[idx - 1];
            return option ? option.latex : taskItem.answer;
        } else {
            return taskItem.answer;
        }
    };

    const handleUpdateAndNavigate = async (e: React.MouseEvent) => {
        e.preventDefault();
        if (!user || IsGenerator) return;
        if (type === "chapter") {
            const currentGradeItem = gradesStudentData?.find(
                (g) => g.id_chapter === idChapter && g.difficulty === difficulty && g.id_year === idYear
            );
            const currentGradeValue = currentGradeItem?.grade || 0;
            if (grade10 > currentGradeValue) {
                console.log("Calling updateGradeForChapter with:", { userId: user.id, idChapter, difficulty, idYear, grade10 });
                try {
                    const result = await updateGradeForChapter(user.id, idChapter, difficulty, idYear, grade10);
                    console.log("Update result:", result);
                } catch (err) {
                    console.error("Exception in updateGradeForChapter:", err);
                }
            }
        } else {
            if (varNumber === undefined) {
                console.error("varNumber не передан для года");
                return;
            }
            const currentGradeItem = gradesStudentData?.find(
                (g) => g.var === varNumber && g.id_year === idYear
            );
            const currentGradeValue = currentGradeItem?.grade || 0;
            if (percentGrade > currentGradeValue) {
                await updateGradeForYear(user.id, idYear, varNumber, percentGrade);
            }
        }
        router.push('/');
    };


    const handleChecked = (index: number) => {
        setIsChecked((prev) => {
            const newState = [...prev];
            newState[index] = !newState[index];
            return newState;
        });
    };

    const handleGenerateSimilar = async () => {
        const selectedTasks = task.filter((_, i) => isChecked[i]);
        if (selectedTasks.length === 0) return;
        setIsLoading(true);
        try {
            const response = await fetch('/api/generate-similar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tasksToGenerate: selectedTasks }),
            });
            const data = await response.json();
            if (!data.success) throw new Error(data.error);
            setTask(data.generatedTasks);
            setIsGenerator(true);
            setIsResult(false);
            setIsChecked(new Array(task.length).fill(false));
        } catch (error) {
            console.error('Ошибка генерации:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (loadingChapter || loadingYearTests) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка результатов...</span>
                </div>
            </div>
        );
    }

    // Отображаемое значение и максимальное значение
    const displayGrade = type === "chapter" ? grade10 : percentGrade;
    const maxGrade = type === "chapter" ? 10 : 100;

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            {/* Информационная шапка (без изменений) */}
            <div className="pt-24 pb-6 px-4 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-5 border border-white/30">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                                    {type === "chapter" ? (
                                        <BookOpen className="w-5 h-5 text-white" />
                                    ) : (
                                        <Calendar className="w-5 h-5 text-white" />
                                    )}
                                </div>
                                <div>
                                    {type === "chapter" ? (
                                        <>
                                            <p className="text-sm text-gray-500">Тема</p>
                                            <h2 className="text-xl font-bold text-gray-800">{currentTopicName}</h2>
                                            <p className="text-sm text-gray-600">Сложность: {difficulty}</p>
                                        </>
                                    ) : (
                                        <>
                                            <p className="text-sm text-gray-500">Тест</p>
                                            <h2 className="text-xl font-bold text-gray-800">
                                                {currentYearInfo?.year} ({currentYearInfo?.type?.toUpperCase()}) вариант {varNumber}
                                            </h2>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col items-end">
                                <div className="flex items-center gap-2 bg-indigo-100/60 px-4 py-2 rounded-full">
                                    <Trophy className="w-5 h-5 text-indigo-600" />
                                    <span className="font-semibold text-indigo-800">
                                        {type === "chapter" ? "Глава" : "Год"} {type === "chapter" ? idChapter : idYear}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pb-12 px-4 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    {/* Карточка с результатом */}
                    <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6 md:p-8 mb-8 text-center">
                        <h1 className="text-3xl font-bold text-gray-800 mb-2">Ваш результат</h1>
                        <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg mb-4">
                            <span className="text-5xl font-bold text-white">{displayGrade}</span>
                            <span className="text-2xl text-white/80">/{maxGrade}</span>
                        </div>
                        <p className="text-lg text-gray-600">
                            Правильных ответов: {correctCount} из {totalCount} ({percentGrade}%)
                        </p>
                        <div className="w-full bg-gray-200/70 rounded-full h-3 mt-4 backdrop-blur-sm">
                            <div
                                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                                style={{ width: `${percentGrade}%` }}
                            />
                        </div>
                    </div>

                    {/* Разбор заданий (без изменений) */}
                    <h2 className="text-2xl font-bold text-gray-800 mb-4 px-2">Разбор заданий</h2>
                    <div className="space-y-4">
                        {task.map((item, index) => {
                            const qType = getQuestionType(item);
                            const isCorrect = result[index];
                            const userAnswerRaw = your_answer[index] || "";
                            let displayUserAnswer = userAnswerRaw;
                            if (qType === "answer_choice") {
                                const idxNum = parseInt(userAnswerRaw);
                                const option = item.options?.[idxNum - 1];
                                if (option) displayUserAnswer = option.latex;
                            } else if (qType === "multiple_choice") {
                                try {
                                    const indexes = JSON.parse(userAnswerRaw);
                                    displayUserAnswer = `Варианты: ${indexes.join(", ")}`;
                                } catch {
                                    displayUserAnswer = userAnswerRaw;
                                }
                            }
                            return (
                                <div
                                    key={index}
                                    className={`bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border transition-all duration-200 overflow-hidden ${isCorrect ? "border-green-300/50" : "border-red-300/50"}`}
                                >
                                    {/* Заголовок вопроса */}
                                    <div
                                        className={`p-5 cursor-pointer flex justify-between items-center ${isCorrect ? "bg-green-50/50" : "bg-red-50/50"}`}
                                        onClick={() => setSeeSolution(prev => { const newState = [...prev]; newState[index] = !newState[index]; return newState; })}
                                    >
                                        <div className="flex items-center gap-3">
                                            {isCorrect ? <CheckCircle className="w-6 h-6 text-green-500" /> : <XCircle className="w-6 h-6 text-red-500" />}
                                            <span className="font-semibold text-gray-800">{type === "chapter" ? `Вопрос ${index + 1}` : item.name}</span>
                                        </div>
                                        {seeSolution[index] ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
                                    </div>

                                    <div className="p-5 pt-0">
                                        <div className="text-gray-700 mb-4"><MathContent text={item.text} /></div>
                                        {(qType === "answer_choice" || qType === "multiple_choice") && item.options && (
                                            <div className="ml-4 mb-4 space-y-1">
                                                {item.options.map((opt, optIndex) => (
                                                    <div key={optIndex} className="flex items-start gap-2">
                                                        <span className="font-medium text-gray-600">{optIndex + 1}.</span>
                                                        <MathContent text={opt.latex} />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        <div className={`p-4 rounded-xl ${isCorrect ? "bg-green-100/50" : "bg-red-100/50"}`}>
                                            {isCorrect ? (
                                                <div className="flex flex-wrap items-center gap-1">
                                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                                    <span className="font-medium text-green-800">Верно!</span>
                                                    <span className="text-gray-600 ml-2">Ответ:</span>
                                                    <MathContent text={formatCorrectAnswer(item)} />
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <div className="flex flex-wrap items-center gap-1">
                                                        <XCircle className="w-5 h-5 text-red-600" />
                                                        <span className="font-medium text-red-800">Неверно</span>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-1 text-gray-700">
                                                        <span>Ваш ответ:</span>
                                                        <MathContent text={displayUserAnswer} />
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-1 text-gray-700">
                                                        <span>Правильный ответ:</span>
                                                        <MathContent text={formatCorrectAnswer(item)} />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        {seeSolution[index] && item.answer && (
                                            <div className="mt-4 p-4 bg-indigo-50/70 rounded-xl border border-indigo-200">
                                                <p className="font-medium text-indigo-800 mb-2">Решение:</p>
                                                <MathContent text={item.answer} />
                                            </div>
                                        )}
                                        {generateSimilar && (
                                            <div className="mt-4 flex justify-end">
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500" checked={isChecked[index] || false} onChange={() => handleChecked(index)} />
                                                    <span className="text-sm text-gray-600">Сгенерировать похожее</span>
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Кнопки (без изменений) */}
                    <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
                        {generateSimilar ? (
                            <>
                                <button onClick={handleGenerateSimilar} disabled={!isChecked.includes(true) || isLoading}
                                    className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${isChecked.includes(true) && !isLoading ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5" : "bg-gray-300 text-gray-500 cursor-not-allowed"}`}>
                                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                                    {isLoading ? "Генерация..." : "Сгенерировать похожие"}
                                </button>
                                <button onClick={() => setGenerateSimilar(false)} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold border border-gray-300 bg-white/50 text-gray-700 hover:bg-white/80 transition">Отмена</button>
                            </>
                        ) : (
                            <button onClick={() => setGenerateSimilar(true)} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold bg-white/80 text-gray-700 border border-gray-300 shadow-md hover:shadow-lg transition">
                                <RefreshCw className="w-5 h-5" /> Сгенерировать похожие задания
                            </button>
                        )}
                        <button
                            onClick={handleUpdateAndNavigate}
                            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                        >
                            <Home className="w-5 h-5" /> На главную
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}