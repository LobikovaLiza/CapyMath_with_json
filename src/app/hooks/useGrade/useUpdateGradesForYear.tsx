"use client";

import { useAuth } from "@/app/context/AuthContext";
import { UpdateGradeResult, StudentInterface, GradesInterface, YearsGradeInterface, YearTestsInterface } from "../../lib/interface";

// Средняя оценка по пройденным вариантам (где grade > 0)
function calculateAverageForTests(
    gradesData: GradesInterface[],
    yearId: string
): number {
    if (!gradesData || gradesData.length === 0) return 0;

    const relevantGrades = gradesData.filter(grade =>
        grade.id_year === yearId && grade.var !== null && (grade.grade || 0) > 0
    );

    if (relevantGrades.length === 0) return 0;

    const total = relevantGrades.reduce((sum, grade) => sum + (grade.grade || 0), 0);
    return Math.round(total / relevantGrades.length);
}

// Средняя оценка по всем вариантам (включая непройденные, считаем их как 0)
function calculateAverageForTestsGivenAll(
    year: YearTestsInterface | null,
    gradesData: GradesInterface[],
    yearId: string
): number {
    if (!gradesData || gradesData.length === 0) return 0;
    if (!year) return 0;

    let total = 0;
    for (let i = 1; i <= year.number_options; i++) {
        const gradeEntry = gradesData.find(g =>
            g.id_year === yearId && g.var === i
        );
        total += gradeEntry?.grade || 0;
    }
    return Math.round(total / year.number_options);
}

export default function useUpdateGradesForYear() {
    const { updateUser } = useAuth();

    const updateGradeForYear = async (
        userId: string,
        idYear: string,
        varNumber: number,
        newScore: number | null
    ): Promise<UpdateGradeResult> => {
        try {
            // 1. Получаем данные о тесте (год)
            const yearTestsRes = await fetch(`http://localhost:3001/YearTests/${idYear}`);
            if (!yearTestsRes.ok) throw new Error(`Тест года ${idYear} не найден`);
            const year: YearTestsInterface = await yearTestsRes.json();


            // 2. Ищем существующую оценку по комбинации полей
            const searchParams = new URLSearchParams({
                id_student: userId,
                id_year: idYear,
                var: String(varNumber),
                id_chapter: "null"
            });
            const existingGradeRes = await fetch(`http://localhost:3001/Grades?${searchParams.toString()}`);
            if (!existingGradeRes.ok) throw new Error('Ошибка при поиске оценки');
            const existingGrades: GradesInterface[] = await existingGradeRes.json();
            const existing = existingGrades.find(g =>
                g.id_student === userId &&
                g.id_year === idYear &&
                g.var === varNumber &&
                g.id_chapter === null   // годовые записи имеют id_chapter = null
            ) || null;

            let gradeOpRes: Response;
            let gradeData: GradesInterface;

            if (existing?.id) {
                // Обновляем существующую запись
                gradeOpRes = await fetch(`http://localhost:3001/Grades/${existing.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...existing, grade: newScore || 0 })
                });
                gradeData = await gradeOpRes.json();
            } else {
                // Создаём новую запись (сервер сгенерирует id)
                const newGrade = {
                    id_chapter: null,
                    difficulty: null,
                    var: varNumber,
                    id_year: idYear,
                    id_student: userId,
                    grade: newScore || 0
                };
                gradeOpRes = await fetch(`http://localhost:3001/Grades`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newGrade)
                });
                if (!gradeOpRes.ok) {
                    const errorText = await gradeOpRes.text();
                    throw new Error(`Ошибка создания оценки: ${errorText}`);
                }
                gradeData = await gradeOpRes.json();
            }

            // 3. Получаем все оценки студента по этому году
            const allGradesRes = await fetch(
                `http://localhost:3001/Grades?id_student=${userId}&id_year=${idYear}`
            );
            const allGrades: GradesInterface[] = await allGradesRes.json();

            // 4. Вычисляем общие оценки по году
            const avgForTest = calculateAverageForTests(allGrades, idYear);
            const avgForTestGivenAll = calculateAverageForTestsGivenAll(year, allGrades, idYear);

            // 5. Обновляем YearsGrade (аналогично)
            const yearGradeSearch = new URLSearchParams({
                id_year: idYear,
                id_student: userId
            });
            const existingYearGradeRes = await fetch(`http://localhost:3001/YearsGrade?${yearGradeSearch.toString()}`);
            const existingYearGrades: YearsGradeInterface[] = await existingYearGradeRes.json();
            const existingYear = existingYearGrades.length > 0 ? existingYearGrades[0] : null;

            let yearGradeOpRes: Response;
            let updatedYearData: any;

            if (existingYear?.id) {
                yearGradeOpRes = await fetch(`http://localhost:3001/YearsGrade/${existingYear.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...existingYear,
                        grade_for_test: avgForTest,
                        grade_for_test_given_all: avgForTestGivenAll
                    })
                });
                updatedYearData = await yearGradeOpRes.json();
            } else {
                const newYearGrade = {
                    id_year: idYear,
                    id_student: userId,
                    grade_for_test: avgForTest,
                    grade_for_test_given_all: avgForTestGivenAll
                };
                yearGradeOpRes = await fetch(`http://localhost:3001/YearsGrade`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newYearGrade)
                });
                if (!yearGradeOpRes.ok) {
                    const errorText = await yearGradeOpRes.text();
                    throw new Error(`Ошибка создания YearGrade: ${errorText}`);
                }
                updatedYearData = await yearGradeOpRes.json();
            }

            // 6. Обновляем статистику студента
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
                gradeData: gradeData,
                chapterData: updatedYearData
            };
        } catch (error) {
            console.error('Ошибка updateGradeForYear:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Неизвестная ошибка',
                data: null,
                gradeData: null,
                chapterData: null
            };
        }
    };
    return { updateGradeForYear };
}