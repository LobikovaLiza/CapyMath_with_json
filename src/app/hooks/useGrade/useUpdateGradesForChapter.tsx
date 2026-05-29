"use client";

import { useAuth } from "@/app/context/AuthContext";
import { UpdateGradeResult, StudentInterface, GradesInterface, ChapterGradeInterface, ChapterInterface, LessonsInfoInterface, YearTestsInterface } from "../../lib/interface";
import { useNewAchievements } from "../useAchievements/useNewAchievements";
import { useSendMessage } from "../useMessages/useSend";

// Получить оценку за конкретную сложность
function getGradeForDifficulty(
    gradesData: GradesInterface[],
    chapterId: string,
    difficulty: string,
    id_year: string
): number {
    const gradeEntry = gradesData?.find(
        (g) => g.id_chapter === chapterId && g.difficulty === difficulty && g.id_year === id_year
    );
    return gradeEntry?.grade || 0;
}

// Средняя оценка для части (A или B) – учитываются только пройденные уровни
// Новая версия: учитывает все годы и все сложности, где нет оценки – считается 0
function calculatePartGivenAll(
    yearsData: YearTestsInterface[],
    gradesData: GradesInterface[],
    chapterId: string,
    part: string
): number {
    const difficulties = part === "A" ? ["1", "2"] : ["3", "4"];
    let total = 0;
    let count = 0;
    for (const year of yearsData) {
        for (const diff of difficulties) {
            total += getGradeForDifficulty(gradesData, chapterId, diff, year.id);
            count++;
        }
    }
    return count === 0 ? 0 : Math.round(total / count);
}

// Если нужна также «оценка только по пройденным» (без учёта непройденных), 
// можно аналогично агрегировать, но пропускать нулевые оценки.
function calculatePartCompleted(
    yearsData: YearTestsInterface[],
    gradesData: GradesInterface[],
    chapterId: string,
    part: string
): number {
    const difficulties = part === "A" ? ["1", "2"] : ["3", "4"];
    let total = 0;
    let count = 0;
    for (const year of yearsData) {
        for (const diff of difficulties) {
            const grade = getGradeForDifficulty(gradesData, chapterId, diff, year.id);
            if (grade > 0) {
                total += grade;
                count++;
            }
        }
    }
    return count === 0 ? 0 : Math.round(total / count);
}

// Средняя оценка для главы по частям (только пройденные части)
function calculateAverageForChapter(
    lessonsInfo: LessonsInfoInterface[]
): number {
    if (!lessonsInfo?.length) return 0;
    const partsWithGrades = lessonsInfo.filter(part => part.grade_for_level && part.grade_for_level > 0);
    if (partsWithGrades.length === 0) return 0;
    const total = partsWithGrades.reduce((sum, part) => sum + (part.grade_for_level || 0), 0);
    return Math.round(total / partsWithGrades.length);
}

// Средняя оценка для главы "given all" – всегда делим на 2 (части A и B)
function calculateAverageForChapterGivenAll(
    userId: string,
    chapterId: string,
    lessonsInfo: LessonsInfoInterface[],
    newAchievements: any,
    sendMessage: any
): number {
    if (!lessonsInfo?.length) return 0;
    let total = 0;
    for (const part of lessonsInfo) {
        total += (part.grade_for_level_given_all || 0);
    }
    const avg = Math.round(total / 2);

    if (avg === 10) {
        (async () => {
            try {
                await newAchievements(userId, chapterId);
                await sendMessage(userId, "student", userId, "", "student", "new_achievements");
            } catch (error) {
                console.error("Ошибка при проверке достижений:", error);
            }
        })();
    }
    return avg;
}


export default function useUpdateGradesForChapter() {
    const { newAchievements } = useNewAchievements();
    const { sendMessage } = useSendMessage();
    const { updateUser } = useAuth();

    const updateGradeForChapter = async (
        userId: string,
        idChapter: string,
        difficulty: string,
        idYear: string,
        newScore: number | null
    ): Promise<UpdateGradeResult> => {
        try {
            // 1. Получаем данные года
            const yearsRes = await fetch(`http://localhost:3001/YearTests`);
            const yearsData: YearTestsInterface[] = await yearsRes.json();

            // 1. Получаем данные главы
            const chaptersRes = await fetch(`http://localhost:3001/Chapters`);
            const chaptersData: ChapterInterface[] = await chaptersRes.json();
            const chapter = chaptersData?.find((item) => item.id == idChapter);
            if (!chapter) throw new Error(`Глава ${idChapter} не найдена`);

            // 2. Ищем существующую оценку по параметрам
            // 2. Ищем существующую оценку по параметрам
            const searchParams = new URLSearchParams({
                id_student: userId,
                id_chapter: idChapter,
                difficulty: difficulty,
                id_year: idYear,
            });
            const url = `http://localhost:3001/Grades?${searchParams.toString()}`;
            console.log("Search URL:", url);
            const existingGradeRes = await fetch(url);
            console.log("Existing grade search status:", existingGradeRes.status);
            if (!existingGradeRes.ok) {
                const errText = await existingGradeRes.text();
                console.error("Search error:", errText);
                throw new Error('Ошибка при поиске оценки');
            }

            const existingGrades: GradesInterface[] = await existingGradeRes.json();
            const existing = existingGrades.find(g =>
                g.id_student === userId &&
                g.id_chapter === idChapter &&
                g.difficulty === difficulty &&
                g.id_year === idYear
            ) || null;

            let gradeOpRes: Response;
            let gradeData: GradesInterface;

            if (existing) {
                // Обновляем существующую запись
                gradeOpRes = await fetch(`http://localhost:3001/Grades/${existing.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...existing, grade: newScore || 0 })
                });
                gradeData = await gradeOpRes.json();
            } else {
                // Создаём новую запись без var (только нужные поля)
                const newGrade = {
                    id: crypto.randomUUID(),
                    id_chapter: idChapter,
                    difficulty: difficulty,
                    var: null,
                    id_year: idYear,
                    id_student: userId,
                    grade: newScore || 0,
                };
                console.log("Creating new grade:", newGrade);
                gradeOpRes = await fetch(`http://localhost:3001/Grades`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newGrade)
                });
                console.log("Create status:", gradeOpRes.status);
                if (!gradeOpRes.ok) {
                    const errorText = await gradeOpRes.text();
                    console.error("Create error response:", errorText);
                    throw new Error(`Ошибка создания оценки: ${gradeOpRes.status} ${errorText}`);
                }
                gradeData = await gradeOpRes.json();
                console.log("Created grade:", gradeData);
            }

            if (!gradeOpRes.ok) throw new Error(`Ошибка сохранения оценки`);

            // 3. Получаем все оценки студента по этой главе и году
            const allGradesRes = await fetch(
                `http://localhost:3001/Grades?id_student=${userId}&id_chapter=${idChapter}`
            );
            const allGrades: GradesInterface[] = await allGradesRes.json();

            // 4. Вычисляем средние для частей A и B
            const partAGrade = calculatePartCompleted(yearsData, allGrades, idChapter, "A");
            const partAGradeAll = calculatePartGivenAll(yearsData, allGrades, idChapter, "A");
            const partBGrade = calculatePartCompleted(yearsData, allGrades, idChapter, "B");
            const partBGradeAll = calculatePartGivenAll(yearsData, allGrades, idChapter, "B");

            const updatedLessonsInfo: LessonsInfoInterface[] = [
                { id: "A", grade_for_level: partAGrade, grade_for_level_given_all: partAGradeAll },
                { id: "B", grade_for_level: partBGrade, grade_for_level_given_all: partBGradeAll }
            ];

            // 5. Средние по главе
            const chapterAvg = calculateAverageForChapter(updatedLessonsInfo);
            const chapterAvgAll = calculateAverageForChapterGivenAll(userId, idChapter, updatedLessonsInfo, newAchievements, sendMessage);

            // 6. Обновляем ChaptersGrade
            const chaptersGradeRes = await fetch(
                `http://localhost:3001/ChaptersGrade?chapter_id=${idChapter}&student_id=${userId}`
            );
            const chaptersGradeArr: ChapterGradeInterface[] = await chaptersGradeRes.json();
            const existingChapterGrade = chaptersGradeArr.length > 0 ? chaptersGradeArr[0] : null;

            let chapterOpRes: Response;
            let updatedChapterData: any;

            if (existingChapterGrade?.id) {
                chapterOpRes = await fetch(`http://localhost:3001/ChaptersGrade/${existingChapterGrade.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...existingChapterGrade,
                        grade_for_lesson: chapterAvg,
                        grade_for_lesson_given_all: chapterAvgAll,
                        lessons_info: updatedLessonsInfo
                    })
                });
                updatedChapterData = await chapterOpRes.json();
            } else {
                const newChapterGrade = {
                    id: `${idChapter}_${userId}`, // если сервер не генерирует id сам, оставляем; иначе можно опустить
                    chapter_id: idChapter,
                    student_id: userId,
                    grade_for_lesson: chapterAvg,
                    grade_for_lesson_given_all: chapterAvgAll,
                    lessons_info: updatedLessonsInfo
                };
                chapterOpRes = await fetch(`http://localhost:3001/ChaptersGrade`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newChapterGrade)
                });
                updatedChapterData = await chapterOpRes.json();
            }
            if (!chapterOpRes.ok) throw new Error(`Ошибка обновления ChaptersGrade`);

            // 7. Обновляем статистику студента
            const userRes = await fetch(`http://localhost:3001/Students/${userId}`);
            const userData: StudentInterface = await userRes.json();
            const scoreToAdd = newScore || 0;
            const updatedCheack = (userData.cheack || 0) + scoreToAdd;
            const updatedWeeklyCheack = (userData.weekly_cheack || 0) + scoreToAdd;

            await fetch(`http://localhost:3001/Students/${userId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...userData,
                    cheack: updatedCheack,
                    weekly_cheack: updatedWeeklyCheack
                })
            });

            updateUser({
                cheack: updatedCheack,
                weekly_cheack: updatedWeeklyCheack
            });

            return {
                success: true,
                data: userData,
                gradeData,
                chapterData: updatedChapterData
            };
        } catch (error) {
            console.error("Ошибка updateGradeForChapter:", error);
            return {
                success: false,
                error: error instanceof Error ? error.message : "Неизвестная ошибка",
                data: null,
                gradeData: null,
                chapterData: null
            };
        }
    };

    return { updateGradeForChapter };
}