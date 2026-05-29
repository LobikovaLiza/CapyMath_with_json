"use client";

import React, { useMemo, useState } from "react";
import { CheckCircleIcon, ChevronRightIcon, BookOpen, Calendar, Trophy, Loader2, RefreshCw } from "lucide-react";
import { TasksInterface } from "@/app/lib/interface";
import { useDataChapters } from "@/app/hooks/useLessons/useDataChapters";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";
import MathRenderer from "../math/MathRenderer";
import { useSimilarTasks } from "@/app/hooks/useTasks/useSimilarTasks";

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

interface TestsPageProps {
    task: TasksInterface[];
    type: string;
    idChapter: string;
    idYear: string;
    difficulty: string;
    setResult: React.Dispatch<React.SetStateAction<boolean[]>>;
    setIsResult: React.Dispatch<React.SetStateAction<boolean>>;
    setYourAnswer: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function TestsPage({
    task,
    type,
    idChapter,
    idYear,
    difficulty,
    setResult,
    setIsResult,
    setYourAnswer,
}: TestsPageProps) {
    const [currentIdx, setCurrentIdx] = useState(0);
    const [selected, setSelected] = useState<number[]>([]);
    const [textAnswer, setTextAnswer] = useState("");

    const { chaptersData, loadingChapter } = useDataChapters();
    const { yearTestsData, loadingYearTests } = useDataYearTests();
    const { similarTasks, loadingSimilar, errorSimilar, fetchSimilarTasks } = useSimilarTasks();

    const [showSimilarModal, setShowSimilarModal] = useState(false);
    const [expandedSolutionId, setExpandedSolutionId] = useState<string | null>(null);

    const current = task[currentIdx];

    const questionType = useMemo(() => {
        if (!current?.options || current.options.length === 0) return "text";
        if (current.answer?.startsWith('[') && current.answer?.endsWith(']')) return "multiple_choice";
        return "answer_choice";
    }, [current]);

    const currentTopicName = useMemo(() => {
        if (type !== "chapter") return null;
        const chapter = chaptersData?.find(ch => ch.id == idChapter);
        return chapter?.name || "Тема не найдена";
    }, [type, idChapter, chaptersData]);

    const currentYearInfo = useMemo(() => {
        return yearTestsData?.find(y => y.id === idYear) || null;
    }, [idYear, yearTestsData]);

    const year_name = (currentYearInfo?.type === "drt" ? "ДРТ " : "РТ ") + currentYearInfo?.year;

    const getTopicNames = (topicIds: string[]) => {
        if (!topicIds || topicIds.length === 0) return "";
        return topicIds
            .map(id => chaptersData?.find(ch => ch.id === id)?.name || `Тема ${id}`)
            .join(", ");
    };

    const isMultiple = questionType === "multiple_choice";
    const isChoice = questionType === "answer_choice";

    const handleSelect = (idx: number) => {
        if (isMultiple) {
            setSelected((prev) =>
                prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
            );
        } else {
            setSelected([idx]);
        }
    };

    const handleNext = () => {
        let userAnswer: string | string[] = textAnswer;
        let isCorrect = false;

        if (isChoice) {
            const selectedOptionId = selected[0];
            userAnswer = String(selectedOptionId);
            isCorrect = userAnswer === current.answer;
        } else if (isMultiple) {
            userAnswer = selected.map(String);
            let correctIndexes: number[];
            try {
                correctIndexes = JSON.parse(current.answer || "[]");
            } catch {
                correctIndexes = [];
            }
            const selectedSorted = [...selected].sort((a, b) => a - b);
            const correctSorted = [...correctIndexes].sort((a, b) => a - b);
            isCorrect = JSON.stringify(selectedSorted) === JSON.stringify(correctSorted);
            userAnswer = JSON.stringify(selectedSorted);
        } else {
            isCorrect = textAnswer.trim() === current.answer;
            userAnswer = textAnswer.trim();
        }

        setResult((prev) => [...prev, isCorrect]);
        setYourAnswer((prev) => [...prev, String(userAnswer)]);

        if (currentIdx + 1 < task.length) {
            setCurrentIdx((prev) => prev + 1);
            setSelected([]);
            setTextAnswer("");
        } else {
            setIsResult(true);
        }
    };

    const hasAnswer = isChoice || isMultiple ? selected.length > 0 : textAnswer.trim() !== "";

    const handleGetSimilar = async () => {
        if (!current) return;
        await fetchSimilarTasks(current.topic, current.difficulty, idYear, current.id);
        setShowSimilarModal(true);
        setExpandedSolutionId(null);
    };

    const getSimilarQuestionType = (task: TasksInterface) => {
        if (!task.options || task.options.length === 0) return "text";
        if (task.answer?.startsWith('[') && task.answer?.endsWith(']')) return "multiple_choice";
        return "answer_choice";
    };

    if (loadingChapter || loadingYearTests) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка информации...</span>
                </div>
            </div>
        );
    }

    if (!task.length) return <div className="p-8 text-center">Нет заданий</div>;
    if (!current) return <div className="p-8 text-center">Загрузка задания...</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            {/* Шапка с информацией */}
            <div className="pt-24 pb-6 px-4 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-5 border border-white/30 mb-8">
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
                                            <h2 className="text-xl font-bold text-gray-800">{year_name}</h2>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pb-12 px-4 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    {/* Прогресс-бар */}
                    <div className="mb-6">
                        <div className="flex justify-between text-sm text-gray-700 mb-1">
                            <span>Вопрос {currentIdx + 1} из {task.length}</span>
                            <span>{Math.round(((currentIdx + 1) / task.length) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200/70 rounded-full h-2 backdrop-blur-sm">
                            <div
                                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                                style={{ width: `${((currentIdx + 1) / task.length) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* Карточка вопроса */}
                    <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6 md:p-8 transition hover:shadow-2xl">
                        <div className="text-2xl font-bold text-gray-800 mb-4">
                            {type === "chapter" ? `${currentIdx + 1}. ${current.name}, ${year_name}` : current.name}
                        </div>

                        {type === "year" && current.topic && current.topic.length > 0 && (
                            <div className="text-sm text-gray-500 mb-4">
                                <span className="font-medium">Темы:</span> {getTopicNames(current.topic)}
                            </div>
                        )}

                        <div className="text-lg text-gray-700 mb-8 leading-relaxed">
                            <MathContent text={current.text} />
                        </div>

                        {/* Варианты ответов */}
                        <div className="space-y-3">
                            {isChoice || isMultiple ? (
                                current.options.map((opt, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSelect(idx + 1)}
                                        className={`w-full text-left p-4 rounded-xl transition-all duration-200 flex items-start gap-3 border ${selected.includes(idx + 1)
                                            ? "border-purple-500 bg-purple-50/70 shadow-md"
                                            : "border-gray-200 bg-white/50 hover:bg-white/80 hover:shadow"
                                            }`}
                                    >
                                        <span className="flex-shrink-0 w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-sm font-medium">
                                            {idx + 1}
                                        </span>
                                        <span className="text-gray-700">
                                            <MathContent text={opt.latex} />
                                        </span>
                                        {selected.includes(idx + 1) && (
                                            <CheckCircleIcon className="w-5 h-5 text-purple-500 ml-auto" />
                                        )}
                                    </button>
                                ))
                            ) : (
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Ваш ответ:</label>
                                    <input
                                        type="text"
                                        value={textAnswer}
                                        onChange={(e) => setTextAnswer(e.target.value)}
                                        placeholder="Введите ответ здесь..."
                                        className="w-full p-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/50 transition"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Кнопка "Подобрать похожие" для годовых тестов */}
                        {type === "year" && (
                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={handleGetSimilar}
                                    className="text-sm text-purple-600 hover:text-purple-800 flex items-center gap-1 transition"
                                >
                                    <RefreshCw className="w-4 h-4" /> Подобрать похожие
                                </button>
                            </div>
                        )}
                    </div>

                    {hasAnswer && (
                        <div className="flex justify-center mt-8">
                            <button
                                onClick={handleNext}
                                className="group bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2"
                            >
                                {currentIdx + 1 === task.length ? "Завершить" : "Далее"}
                                <ChevronRightIcon className="w-5 h-5 group-hover:translate-x-1 transition" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Модальное окно с похожими заданиями */}
            {showSimilarModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-auto p-6 shadow-xl">
                        <h3 className="text-xl font-bold mb-4">Похожие задания</h3>
                        {loadingSimilar ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                            </div>
                        ) : errorSimilar ? (
                            <p className="text-red-500">{errorSimilar}</p>
                        ) : similarTasks.length === 0 ? (
                            <p className="text-gray-500">Нет похожих заданий</p>
                        ) : (
                            <div className="space-y-6">
                                {similarTasks.map((task, idx) => {
                                    const qType = getSimilarQuestionType(task);
                                    const isExpanded = expandedSolutionId === task.id;
                                    const taskYearInfo = yearTestsData?.find(y => y.id === task.id_year);
                                    const taskYearName = taskYearInfo
                                        ? (taskYearInfo.type === "drt" ? "ДРТ " : "РТ ") + taskYearInfo.year
                                        : task.id_year;
                                    return (
                                        <div key={task.id} className="border rounded-xl p-4 hover:shadow-md transition">
                                            <div className="font-medium text-gray-800 mb-2">
                                                {idx + 1}. {task.name} ({taskYearName}, сложность {task.difficulty})
                                            </div>
                                            <div className="text-gray-700 mb-3">
                                                <MathContent text={task.text} />
                                            </div>
                                            {qType !== "text" && task.options && (
                                                <div className="ml-4 mb-3 space-y-1">
                                                    {task.options.map((opt, optIdx) => (
                                                        <div key={optIdx} className="flex items-start gap-2">
                                                            <span className="font-medium text-gray-600">{optIdx + 1}.</span>
                                                            <MathContent text={opt.latex} />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            <button
                                                onClick={() => setExpandedSolutionId(isExpanded ? null : task.id)}
                                                className="text-sm text-purple-600 hover:text-purple-800 underline mt-2"
                                            >
                                                {isExpanded ? "Скрыть ответ" : "Показать ответ"}
                                            </button>
                                            {isExpanded && (
                                                <div className="mt-3 p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                                                    <p className="font-medium text-indigo-800 mb-1">Ответ:</p>
                                                    <MathContent text={task.answer || "Ответ не добавлен"} />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        <div className="flex justify-end mt-6">
                            <button
                                onClick={() => setShowSimilarModal(false)}
                                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                            >
                                Закрыть
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}