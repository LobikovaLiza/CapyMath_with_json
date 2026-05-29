"use client";

import { useEffect, useState } from "react";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";
import { useDataChapters } from "@/app/hooks/useLessons/useDataChapters";
import { TasksInterface, ChapterInterface, YearTestsInterface } from "@/app/lib/interface";
import { BookOpen, Calendar, Filter, Eye, EyeOff, X, Search, Sigma, Shapes, Loader2, ChevronDown } from "lucide-react";
import MathRenderer from "../math/MathRenderer";

// Компонент для рендеринга LaTeX и текста (как в существующих примерах)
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

export default function FilterTasks() {
    const { yearTestsData } = useDataYearTests();
    const { chaptersData } = useDataChapters();

    // Все задачи
    const [allTasks, setAllTasks] = useState<TasksInterface[]>([]);
    const [loadingTasks, setLoadingTasks] = useState(true);
    const [errorTasks, setErrorTasks] = useState<string | null>(null);

    // Множественный выбор
    const [selectedYears, setSelectedYears] = useState<string[]>([]);
    const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
    const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);

    // Открытые секции фильтра
    const [openSection, setOpenSection] = useState<"year" | "topic" | "difficulty" | null>(null);

    // Показать/скрыть ответы для задач (по id)
    const [visibleAnswers, setVisibleAnswers] = useState<Set<string>>(new Set());

    // Загрузка всех задач
    useEffect(() => {
        const loadTasks = async () => {
            try {
                const res = await fetch("http://localhost:3001/Tasks");
                if (!res.ok) throw new Error("Ошибка загрузки задач");
                const data: TasksInterface[] = await res.json();
                setAllTasks(data);
            } catch (e: any) {
                setErrorTasks(e.message);
            } finally {
                setLoadingTasks(false);
            }
        };
        loadTasks();
    }, []);

    // Переключение ответа
    const toggleAnswer = (taskId: string) => {
        setVisibleAnswers((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(taskId)) newSet.delete(taskId);
            else newSet.add(taskId);
            return newSet;
        });
    };

    // Фильтрация задач
    const filteredTasks = allTasks.filter((task) => {
        // Если выбраны годы, задача должна принадлежать одному из них
        if (selectedYears.length > 0 && !selectedYears.includes(task.id_year)) return false;
        // Если выбраны темы, задача должна содержать хотя бы одну из выбранных тем (поле topic – массив id)
        if (selectedTopics.length > 0) {
            const taskTopics = task.topic || [];
            if (!taskTopics.some((t) => selectedTopics.includes(t))) return false;
        }
        // Если выбраны сложности, задача должна иметь одну из них
        if (selectedDifficulties.length > 0 && !selectedDifficulties.includes(task.difficulty)) return false;
        return true;
    });

    // Сброс фильтра
    const resetFilter = () => {
        setSelectedYears([]);
        setSelectedTopics([]);
        setSelectedDifficulties([]);
    };

    // Переключение элемента в массиве (для множественного выбора)
    const toggleArrayItem = (arr: string[], item: string, setter: (v: string[]) => void) => {
        if (arr.includes(item)) setter(arr.filter((i) => i !== item));
        else setter([...arr, item]);
    };

    // Иконка раздела для главы
    const getSectionIcon = (chapter: ChapterInterface) => {
        if (chapter.section === "algebra") return <Sigma className="w-4 h-4" />;
        if (chapter.section === "geometry") return <Shapes className="w-4 h-4" />;
        return <BookOpen className="w-4 h-4" />;
    };

    // Форматирование правильного ответа (как в TeacherTestPage)
    const formatCorrectAnswer = (task: TasksInterface) => {
        const qType = getQuestionType(task);
        if (qType === "multiple_choice") {
            try {
                const indexes = JSON.parse(task.answer);
                return `Варианты: ${indexes.join(", ")}`;
            } catch {
                return task.answer;
            }
        } else if (qType === "answer_choice") {
            const idx = parseInt(task.answer);
            const option = task.options?.[idx - 1];
            return option ? option.latex : task.answer;
        } else {
            return task.answer;
        }
    };

    const getQuestionType = (task: TasksInterface) => {
        if (!task.options || task.options.length === 0) return "text";
        if (task.answer?.startsWith("[") && task.answer?.endsWith("]")) return "multiple_choice";
        return "answer_choice";
    };

    return (
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/50 shadow-xl p-6">
            {/* Заголовок фильтра */}
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                    <Filter className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h3 className="text-xl font-semibold text-gray-800">Подбор задач</h3>
                    <p className="text-sm text-gray-500">Выберите параметры (можно несколько)</p>
                </div>
            </div>

            {/* Выбор годов */}
            <div className="mb-4">
                <button
                    onClick={() => setOpenSection(openSection === "year" ? null : "year")}
                    className={`w-full flex items-center justify-between px-5 py-3 rounded-xl font-medium transition-all duration-300 ${openSection === "year"
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                        : "bg-white/60 backdrop-blur-sm text-gray-700 border border-white/40 hover:bg-white/80"
                        }`}
                >
                    <span className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        {selectedYears.length > 0
                            ? `Выбрано годов: ${selectedYears.length}`
                            : "Выберите годы"}
                    </span>
                    <ChevronDown className={`w-5 h-5 transition-transform ${openSection === "year" ? "rotate-180" : ""}`} />
                </button>
                {openSection === "year" && (
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 animate-in fade-in">
                        {yearTestsData?.map((year) => {
                            const isSelected = selectedYears.includes(year.id);
                            return (
                                <button
                                    key={year.id}
                                    onClick={() => toggleArrayItem(selectedYears, year.id, setSelectedYears)}
                                    className={`p-3 rounded-xl text-sm font-medium transition-all border ${isSelected
                                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent shadow-md"
                                        : "bg-white/50 border-white/40 hover:bg-white/80"
                                        }`}
                                >
                                    {year.type === "drt" ? "ДРТ " : "РТ "}
                                    {year.year}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Выбор тем (глав) */}
            <div className="mb-4">
                <button
                    onClick={() => setOpenSection(openSection === "topic" ? null : "topic")}
                    className={`w-full flex items-center justify-between px-5 py-3 rounded-xl font-medium transition-all duration-300 ${openSection === "topic"
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                        : "bg-white/60 backdrop-blur-sm text-gray-700 border border-white/40 hover:bg-white/80"
                        }`}
                >
                    <span className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5" />
                        {selectedTopics.length > 0
                            ? `Выбрано тем: ${selectedTopics.length}`
                            : "Выберите темы"}
                    </span>
                    <ChevronDown className={`w-5 h-5 transition-transform ${openSection === "topic" ? "rotate-180" : ""}`} />
                </button>
                {openSection === "topic" && (
                    <div className="mt-3 max-h-64 overflow-y-auto space-y-2 animate-in fade-in">
                        {chaptersData?.map((chapter) => {
                            const isSelected = selectedTopics.includes(chapter.id);
                            return (
                                <button
                                    key={chapter.id}
                                    onClick={() => toggleArrayItem(selectedTopics, chapter.id, setSelectedTopics)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border ${isSelected
                                        ? "bg-purple-100 border-purple-300 shadow-sm"
                                        : "bg-white/50 border-white/40 hover:bg-white/80"
                                        }`}
                                >
                                    <span className="text-purple-500">{getSectionIcon(chapter)}</span>
                                    <div className="text-left flex-1">
                                        <p className="font-medium text-gray-800">{chapter.name}</p>
                                        <p className="text-xs text-gray-500">Урок {chapter.id}</p>
                                    </div>
                                    {isSelected && (
                                        <span className="text-purple-600 font-bold">✓</span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Выбор сложностей */}
            <div className="mb-4">
                <button
                    onClick={() => setOpenSection(openSection === "difficulty" ? null : "difficulty")}
                    className={`w-full flex items-center justify-between px-5 py-3 rounded-xl font-medium transition-all duration-300 ${openSection === "difficulty"
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                        : "bg-white/60 backdrop-blur-sm text-gray-700 border border-white/40 hover:bg-white/80"
                        }`}
                >
                    <span className="flex items-center gap-2">
                        <Filter className="w-5 h-5" />
                        {selectedDifficulties.length > 0
                            ? `Выбрано сложностей: ${selectedDifficulties.length}`
                            : "Выберите сложность"}
                    </span>
                    <ChevronDown className={`w-5 h-5 transition-transform ${openSection === "difficulty" ? "rotate-180" : ""}`} />
                </button>
                {openSection === "difficulty" && (
                    <div className="mt-3 grid grid-cols-4 gap-3 animate-in fade-in">
                        {["1", "2", "3", "4"].map((diff) => {
                            const isSelected = selectedDifficulties.includes(diff);
                            return (
                                <button
                                    key={diff}
                                    onClick={() => toggleArrayItem(selectedDifficulties, diff, setSelectedDifficulties)}
                                    className={`p-3 rounded-xl text-sm font-semibold transition-all border ${isSelected
                                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent shadow-md"
                                        : "bg-white/50 border-white/40 hover:bg-white/80"
                                        }`}
                                >
                                    {diff}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Кнопка сброса */}
            {(selectedYears.length > 0 || selectedTopics.length > 0 || selectedDifficulties.length > 0) && (
                <div className="flex justify-end mt-4">
                    <button onClick={resetFilter} className="text-sm text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1">
                        <X className="w-4 h-4" /> Сбросить все фильтры
                    </button>
                </div>
            )}

            {/* Отображение задач */}
            <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Search className="w-5 h-5" />
                    Найдено задач: {filteredTasks.length}
                </h3>

                {loadingTasks && (
                    <div className="flex justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                    </div>
                )}
                {errorTasks && <p className="text-red-500 text-center py-4">{errorTasks}</p>}

                {!loadingTasks && !errorTasks && filteredTasks.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <Filter className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>Нет задач, соответствующих выбранным фильтрам</p>
                    </div>
                )}

                <div className="space-y-4">
                    {filteredTasks.map((task) => {
                        const yearInfo = yearTestsData?.find((y) => y.id === task.id_year);
                        const yearLabel = yearInfo ? `${yearInfo.type === "drt" ? "ДРТ" : "РТ"} ${yearInfo.year}` : task.id_year;
                        const chapterNames = (task.topic || [])
                            .map((id) => chaptersData?.find((ch) => ch.id === id)?.name)
                            .filter(Boolean)
                            .join(", ");
                        const showAnswer = visibleAnswers.has(task.id);
                        const qType = getQuestionType(task);

                        return (
                            <div
                                key={task.id}
                                className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/30 p-5 hover:shadow-xl transition-all"
                            >
                                <div className="flex flex-col sm:flex-row justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                                            <Calendar className="w-4 h-4" /> {yearLabel}
                                            {chapterNames && (
                                                <>
                                                    <span className="mx-1">•</span>
                                                    <BookOpen className="w-4 h-4" /> {chapterNames}
                                                </>
                                            )}
                                            <span className="mx-1">•</span>
                                            <span>Сложность {task.difficulty}</span>
                                        </div>
                                        <div className="text-lg font-semibold text-gray-800 mb-2">{task.name}</div>
                                        <div className="text-gray-700 mb-4 leading-relaxed">
                                            <MathContent text={task.text} />
                                        </div>
                                        {qType !== "text" && task.options && (
                                            <div className="ml-4 mb-4 space-y-1">
                                                {task.options.map((opt, idx) => (
                                                    <div key={idx} className="flex items-start gap-2">
                                                        <span className="font-medium text-gray-600">{idx + 1}.</span>
                                                        <MathContent text={opt.latex} />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-start">
                                        <button
                                            onClick={() => toggleAnswer(task.id)}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-100/70 text-indigo-700 hover:bg-indigo-200/70 transition shadow-sm"
                                        >
                                            {showAnswer ? (
                                                <>
                                                    <EyeOff className="w-4 h-4" /> Скрыть
                                                </>
                                            ) : (
                                                <>
                                                    <Eye className="w-4 h-4" /> Ответ
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                                {showAnswer && (
                                    <div className="mt-4 p-4 bg-indigo-50/70 rounded-xl border border-indigo-200">
                                        <p className="font-medium text-indigo-800 mb-2">Правильный ответ:</p>
                                        <MathContent text={formatCorrectAnswer(task)} />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}