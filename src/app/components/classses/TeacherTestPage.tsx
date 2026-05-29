"use client";

import { TasksInterface } from "@/app/lib/interface";
import Link from "next/link";
import { useState } from "react";
import { useDataChapters } from "@/app/hooks/useLessons/useDataChapters";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";
import { useSimilarTasks } from "@/app/hooks/useTasks/useSimilarTasks";
import MathRenderer from "../math/MathRenderer";
import { BookOpen, Calendar, Home, Eye, EyeOff, RefreshCw, Loader2 } from "lucide-react";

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

interface TeacherTestPageProps {
    task: TasksInterface[];
    type: string;
    idChapter: string;
    idYear: string;
    difficulty?: string;
    onRegenerate?: (newTasks: TasksInterface[]) => void;
}

export default function TeacherTestPage({ task, type, idChapter, idYear, difficulty, onRegenerate }: TeacherTestPageProps) {
    const [seeSolution, setSeeSolution] = useState<boolean[]>(() => new Array(task.length).fill(false));
    const { chaptersData } = useDataChapters();
    const { yearTestsData } = useDataYearTests();
    const { similarTasks, loadingSimilar, errorSimilar, fetchSimilarTasks } = useSimilarTasks();

    // Поиск похожих (модальное окно)
    const [showSimilarModal, setShowSimilarModal] = useState(false);
    const [expandedSolutionId, setExpandedSolutionId] = useState<string | null>(null);
    const [currentSearchTask, setCurrentSearchTask] = useState<TasksInterface | null>(null);

    // Генерация похожих (выбор заданий)
    const [generateMode, setGenerateMode] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [selectedTasks, setSelectedTasks] = useState<boolean[]>(() => new Array(task.length).fill(false));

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

    const currentTopicName = chaptersData?.find(ch => ch.id == idChapter)?.name;
    const currentYearInfo = yearTestsData?.find(y => y.id === idYear);
    const year_name = (currentYearInfo?.type === "drt" ? "ДРТ " : "РТ ") + currentYearInfo?.year;

    // Обработчики для поиска похожих
    const handleShowSimilar = (taskItem: TasksInterface) => {
        setCurrentSearchTask(taskItem);
        fetchSimilarTasks(taskItem.topic, taskItem.difficulty, idYear, taskItem.id);
        setShowSimilarModal(true);
        setExpandedSolutionId(null);
    };

    const getSimilarQuestionType = (task: TasksInterface) => {
        if (!task.options || task.options.length === 0) return "text";
        if (task.answer?.startsWith('[') && task.answer?.endsWith(']')) return "multiple_choice";
        return "answer_choice";
    };

    // Обработчики для генерации похожих
    const toggleSelectTask = (index: number) => {
        const newSelected = [...selectedTasks];
        newSelected[index] = !newSelected[index];
        setSelectedTasks(newSelected);
    };

    const handleGenerateSimilar = async () => {
        const tasksToGenerate = task.filter((_, i) => selectedTasks[i]);
        if (tasksToGenerate.length === 0) return;
        setIsGenerating(true);
        try {
            const response = await fetch('/api/generate-similar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tasksToGenerate }),
            });
            const data = await response.json();
            if (!data.success) throw new Error(data.error);
            if (onRegenerate) {
                onRegenerate(data.generatedTasks);
                setGenerateMode(false);
                setSelectedTasks(new Array(task.length).fill(false));
            } else {
                console.warn("onRegenerate не передан");
            }
        } catch (error) {
            console.error('Ошибка генерации:', error);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            {/* Шапка */}
            <div className="pt-24 pb-6 px-4 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-5 border border-white/30">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                                    {type === "chapter" ? <BookOpen className="w-5 h-5 text-white" /> : <Calendar className="w-5 h-5 text-white" />}
                                </div>
                                <div>
                                    {type === "chapter" ? (
                                        <>
                                            <p className="text-sm text-gray-500">Урок {idChapter}</p>
                                            <h2 className="text-xl font-bold text-gray-800">{currentTopicName || "Тема не найдена"}</h2>
                                            <p className="text-sm text-gray-600 mt-1">Сложность: {difficulty}</p>
                                        </>
                                    ) : (
                                        <>
                                            <p className="text-sm text-gray-500">Тест</p>
                                            <h2 className="text-xl font-bold text-gray-800">{year_name}</h2>
                                            <p className="text-sm text-gray-600 mt-1">Вариант {currentYearInfo?.number_options || idYear}</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Список заданий */}
            <div className="pb-12 px-4 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    {task.map((item, index) => {
                        const qType = getQuestionType(item);
                        const showSolution = seeSolution[index];
                        const isSelected = selectedTasks[index];

                        return (
                            <div key={index} className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6 md:p-8 mb-6 transition hover:shadow-2xl">
                                <div className="flex flex-col gap-4">
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <div className="text-xl font-bold text-gray-800 mb-2">Задание {item.name}</div>
                                            <div className="text-gray-700 mb-4 leading-relaxed"><MathContent text={item.text} /></div>
                                            {qType !== "text" && item.options && (
                                                <div className="ml-4 mb-4 space-y-1">
                                                    {item.options.map((opt, optIndex) => (
                                                        <div key={optIndex} className="flex items-start gap-2">
                                                            <span className="font-medium text-gray-600">{optIndex + 1}.</span>
                                                            <MathContent text={opt.latex} />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <button
                                                onClick={() => setSeeSolution(prev => { const newState = [...prev]; newState[index] = !newState[index]; return newState; })}
                                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-100/70 text-indigo-700 hover:bg-indigo-200/70 transition shadow-sm"
                                            >
                                                {showSolution ? <><EyeOff className="w-4 h-4" /><span>Скрыть ответ</span></> : <><Eye className="w-4 h-4" /><span>Показать ответ</span></>}
                                            </button>

                                            {type === "year" && (
                                                <button
                                                    onClick={() => handleShowSimilar(item)}
                                                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-100/70 text-purple-700 hover:bg-purple-200/70 transition shadow-sm"
                                                >
                                                    <RefreshCw className="w-4 h-4" /> Похожие
                                                </button>
                                            )}

                                            {generateMode && (
                                                <label className="flex items-center gap-2 cursor-pointer justify-center mt-2">
                                                    <input type="checkbox" className="w-4 h-4 rounded" checked={isSelected} onChange={() => toggleSelectTask(index)} />
                                                    <span className="text-sm">Выбрать</span>
                                                </label>
                                            )}
                                        </div>
                                    </div>

                                    {showSolution && (
                                        <div className="mt-4 p-4 bg-indigo-50/70 rounded-xl border border-indigo-200">
                                            <p className="font-medium text-indigo-800 mb-2">Ответ:</p>
                                            <MathContent text={formatCorrectAnswer(item)} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {/* Кнопки управления генерацией */}
                    <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
                        {generateMode ? (
                            <>
                                <button
                                    onClick={handleGenerateSimilar}
                                    disabled={!selectedTasks.some(v => v) || isGenerating}
                                    className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${selectedTasks.some(v => v) && !isGenerating
                                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl"
                                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                                        }`}
                                >
                                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                                    {isGenerating ? "Генерация..." : "Сгенерировать похожие"}
                                </button>
                                <button
                                    onClick={() => { setGenerateMode(false); setSelectedTasks(new Array(task.length).fill(false)); }}
                                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold border border-gray-300 bg-white/50 text-gray-700 hover:bg-white/80 transition"
                                >
                                    Отмена
                                </button>
                            </>
                        ) : (
                            <button onClick={() => setGenerateMode(true)} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold bg-white/80 text-gray-700 border border-gray-300 shadow-md hover:shadow-lg transition">
                                <RefreshCw className="w-5 h-5" /> Сгенерировать похожие задания
                            </button>
                        )}

                        <Link href="/" className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl transition">
                            <Home className="w-5 h-5" /> На главную
                        </Link>
                    </div>
                </div>
            </div>

            {/* Модальное окно для поиска похожих */}
            {showSimilarModal && currentSearchTask && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-auto p-6 shadow-xl">
                        <h3 className="text-xl font-bold mb-4">Похожие задания</h3>
                        {loadingSimilar ? (
                            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-purple-600" /></div>
                        ) : errorSimilar ? (
                            <p className="text-red-500">{errorSimilar}</p>
                        ) : similarTasks.length === 0 ? (
                            <p className="text-gray-500">Нет похожих заданий</p>
                        ) : (
                            <div className="space-y-6">
                                {similarTasks.map((simTask, idx) => {
                                    const qType = getSimilarQuestionType(simTask);
                                    const isExpanded = expandedSolutionId === simTask.id;
                                    const taskYearInfo = yearTestsData?.find(y => y.id === simTask.id_year);
                                    const taskYearName = taskYearInfo ? (taskYearInfo.type === "drt" ? "ДРТ " : "РТ ") + taskYearInfo.year : simTask.id_year;
                                    return (
                                        <div key={simTask.id} className="border rounded-xl p-4 hover:shadow-md transition">
                                            <div className="font-medium text-gray-800 mb-2">{idx + 1}. {simTask.name} ({taskYearName}, сложность {simTask.difficulty})</div>
                                            <div className="text-gray-700 mb-3"><MathContent text={simTask.text} /></div>
                                            {qType !== "text" && simTask.options && (
                                                <div className="ml-4 mb-3 space-y-1">
                                                    {simTask.options.map((opt, optIdx) => (
                                                        <div key={optIdx} className="flex items-start gap-2">
                                                            <span className="font-medium text-gray-600">{optIdx + 1}.</span>
                                                            <MathContent text={opt.latex} />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            <button onClick={() => setExpandedSolutionId(isExpanded ? "" : simTask.id)} className="text-sm text-purple-600 underline mt-2">
                                                {isExpanded ? "Скрыть ответ" : "Показать ответ"}
                                            </button>
                                            {isExpanded && (
                                                <div className="mt-3 p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                                                    <p className="font-medium text-indigo-800 mb-1">Ответ:</p>
                                                    <MathContent text={formatCorrectAnswer(simTask)} />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        <div className="flex justify-end mt-6">
                            <button onClick={() => setShowSimilarModal(false)} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition">Закрыть</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}