"use client";

import HeadPage from "@/app/components/header/HeadPage";
import { useAuth } from "@/app/context/AuthContext";
import { useDataGroups } from "@/app/hooks/useGroups/useDataGroups";
import { useNewHomework } from "@/app/hooks/useGroups/useNewHomework";
import { useDataChapters } from "@/app/hooks/useLessons/useDataChapters";
import { useDataYearTests } from "@/app/hooks/useLessons/useDataYearTests";
import { useSendMessage } from "@/app/hooks/useMessages/useSend";
import { HomeworkItem } from "@/app/lib/interface";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BookOpen, ChevronDown, Sigma, Shapes } from "lucide-react";

const partLabels: Record<string, string[]> = {
    "Часть A": ["Сложность А1 – А9", "Сложность А10 – А18"],
    "Часть Б": ["Сложность Б1 – Б7", "Сложность Б8 – Б14"],
};

export default function HomeworkPage() {
    const params = useParams();
    const id = params.id as string;
    const { user } = useAuth();
    const { sendMessage } = useSendMessage();
    const router = useRouter();
    const { chaptersData } = useDataChapters();
    const { yearTestsData } = useDataYearTests();
    const { groupsData } = useDataGroups(user?.id || "");
    const [isActive, setIsActive] = useState(false);
    const [homeworks, setHomeworks] = useState<HomeworkItem[]>([]);
    const { newHomework } = useNewHomework();

    const group = useMemo(
        () => groupsData?.find((g) => g.id === id),
        [groupsData, id]
    );

    const parts = ["Часть A", "Часть Б"];

    // Исправлено: ?? false гарантирует boolean
    const isHomeworkInGroup = (chapterId: string, difficulty: string, yearId: string): boolean => {
        return group?.homeworks?.some(
            (hw) =>
                hw.id_chapter === chapterId &&
                hw.difficulty === difficulty &&
                hw.id_year === yearId
        ) ?? false;
    };

    const isHomeworkSelected = (chapterId: string, difficulty: string, yearId: string): boolean => {
        return homeworks.some(
            (hw) =>
                hw.id_chapter === chapterId &&
                hw.difficulty === difficulty &&
                hw.id_year === yearId
        );
    };

    function handleAddHomeworks(chapterId: string, difficulty: string, yearId: string) {
        if (isHomeworkInGroup(chapterId, difficulty, yearId)) return;

        setHomeworks((prev) => {
            const exists = prev.some(
                (hw) =>
                    hw.id_chapter === chapterId &&
                    hw.difficulty === difficulty &&
                    hw.id_year === yearId
            );
            if (exists) {
                return prev.filter(
                    (hw) =>
                        !(
                            hw.id_chapter === chapterId &&
                            hw.difficulty === difficulty &&
                            hw.id_year === yearId
                        )
                );
            } else {
                return [
                    ...prev,
                    { id_chapter: chapterId, difficulty, id_year: yearId },
                ];
            }
        });
    }

    async function handleSendHomeworks() {
        if (homeworks.length === 0) return;
        await newHomework(group?.id || "", homeworks);
        group?.id_student.forEach((student) => {
            sendMessage(
                student,
                "student",
                user.id,
                user.name,
                user.role,
                "new_homework"
            );
        });
        router.push(`/groups/${group?.id}?id_user=${user.id}`);
    }

    if (!user) {
        return (
            <div className="my-[10px] mx-[5%]">
                <p className="text-[25px] mb-[15px]">Группы</p>
                <div>Загрузка...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
            <HeadPage />
            <div className="max-w-7xl mx-auto px-4 mt-[81px] pb-10">
                <div className="text-center my-10">
                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Новое задание для группы {group?.name}
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Выберите тесты из списка ниже
                    </p>
                </div>

                <div className="flex justify-center gap-4 mb-10">
                    <button
                        onClick={() => setIsActive(true)}
                        className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ${isActive
                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25"
                            : "bg-white/70 backdrop-blur-sm text-gray-700 border border-white/50 hover:bg-white/90"
                            }`}
                    >
                        Просмотр заданий
                    </button>
                    <button
                        onClick={() => setIsActive(false)}
                        className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-300 ${!isActive
                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25"
                            : "bg-white/70 backdrop-blur-sm text-gray-700 border border-white/50 hover:bg-white/90"
                            }`}
                    >
                        Выбор заданий
                    </button>
                </div>

                <div className="space-y-8">
                    {chaptersData?.map((chapter) => {
                        const SectionIcon =
                            chapter.section === "algebra"
                                ? Sigma
                                : chapter.section === "geometry"
                                    ? Shapes
                                    : BookOpen;

                        return (
                            <ChapterBlock
                                key={chapter.id}
                                chapter={chapter}
                                SectionIcon={SectionIcon}
                                parts={parts}
                                isActive={isActive}
                                isHomeworkInGroup={isHomeworkInGroup}
                                isHomeworkSelected={isHomeworkSelected}
                                onToggleHomework={handleAddHomeworks}
                            />
                        );
                    })}
                </div>

                <div className="mt-12 flex justify-center">
                    {homeworks.length > 0 ? (
                        <button
                            onClick={handleSendHomeworks}
                            className="px-10 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-2xl shadow-xl shadow-purple-500/25 hover:scale-105 transition-transform"
                        >
                            Отправить {homeworks.length} заданий
                        </button>
                    ) : (
                        <div className="px-10 py-3.5 bg-white/70 backdrop-blur-sm text-gray-500 font-semibold rounded-2xl border border-white/50">
                            Выберите задания для начала
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function ChapterBlock({
    chapter,
    SectionIcon,
    parts,
    isActive,
    isHomeworkInGroup,
    isHomeworkSelected,
    onToggleHomework,
}: {
    chapter: any;
    SectionIcon: any;
    parts: string[];
    isActive: boolean;
    isHomeworkInGroup: (chapterId: string, difficulty: string, yearId: string) => boolean;
    isHomeworkSelected: (chapterId: string, difficulty: string, yearId: string) => boolean;
    onToggleHomework: (chapterId: string, difficulty: string, yearId: string) => void;
}) {
    const [activePart, setActivePart] = useState<string | null>(null);
    const { yearTestsData } = useDataYearTests();

    const togglePart = (part: string) => {
        setActivePart((prev) => (prev === part ? null : part));
    };

    return (
        <div className="mb-6">
            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-2xl border border-white/40 shadow-lg overflow-hidden">
                <div className="flex items-center justify-between p-4 md:p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                            <SectionIcon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-purple-700 font-medium">
                                Урок {chapter.id}
                            </p>
                            <h3 className="text-xl font-semibold text-gray-800">
                                {chapter.name}
                            </h3>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap justify-center gap-4 mt-5">
                {parts.map((part, i) => {
                    const isOpen = activePart === part;
                    return (
                        <div key={part} className="w-full max-w-xl">
                            <button
                                onClick={() => togglePart(part)}
                                className={`w-full flex items-center justify-between gap-3 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${isOpen
                                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                                    : "bg-white/60 backdrop-blur-sm text-gray-700 border border-white/40 hover:bg-white/80 hover:shadow-md"
                                    }`}
                            >
                                <span className="flex items-center gap-2">{part}</span>
                                <ChevronDown
                                    className={`w-5 h-5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            {isOpen && (
                                <div className="mt-4 animate-in slide-in-from-top-2 duration-300 space-y-4">
                                    {parts.map((_, idx) => {
                                        const difficulty = i === 0 ? idx + 1 : idx + 3; // A:1,2 B:3,4
                                        const label = partLabels[part][idx];
                                        return (
                                            <div
                                                key={idx}
                                                className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/50 shadow-xl p-5"
                                            >
                                                <h4 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
                                                    <SectionIcon className="w-4 h-4 text-purple-500" />
                                                    {label}
                                                </h4>
                                                <div className="flex flex-wrap gap-3">
                                                    {yearTestsData?.map((year) => {
                                                        const difficultyStr = String(difficulty);
                                                        const inGroup = isHomeworkInGroup(
                                                            chapter.id,
                                                            difficultyStr,
                                                            year.id
                                                        );
                                                        const selected = isHomeworkSelected(
                                                            chapter.id,
                                                            difficultyStr,
                                                            year.id
                                                        );
                                                        const testName =
                                                            (year.type === "drt" ? "ДРТ " : "РТ ") + year.year;

                                                        const cardStyle = inGroup
                                                            ? "bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white shadow-lg"
                                                            : selected
                                                                ? "bg-gradient-to-br from-purple-400 to-pink-400 text-white shadow-md"
                                                                : "bg-gray-100/80 text-gray-600 border border-gray-200/50";

                                                        const content = (
                                                            <div
                                                                className={`min-w-[5rem] h-16 px-3 rounded-xl flex flex-col items-center justify-center transition-all duration-200 shadow-sm hover:scale-105 hover:shadow-md ${cardStyle}`}
                                                            >
                                                                <span className="text-sm font-semibold leading-tight whitespace-nowrap">
                                                                    {testName}
                                                                </span>
                                                            </div>
                                                        );

                                                        if (isActive) {
                                                            return (
                                                                <Link
                                                                    key={year.id}
                                                                    href={`/classes?id_chapter=${chapter.id}&difficulty=${difficulty}&id_year=${year.id}&type=chapter`}
                                                                >
                                                                    {content}
                                                                </Link>
                                                            );
                                                        }

                                                        return (
                                                            <div
                                                                key={year.id}
                                                                onClick={() =>
                                                                    onToggleHomework(
                                                                        chapter.id,
                                                                        difficultyStr,
                                                                        year.id
                                                                    )
                                                                }
                                                                className="cursor-pointer"
                                                            >
                                                                {content}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}