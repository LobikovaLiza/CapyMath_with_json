import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { tasksToGenerate } = await req.json();

        if (!tasksToGenerate || !tasksToGenerate.length) {
            return NextResponse.json({ success: false, error: 'Нет задач для генерации' }, { status: 400 });
        }

        const prompt = `
Ты — генератор учебных задач по математике. 
Ниже приведены примеры задач в формате JSON. 
Сгенерируй для КАЖДОЙ из них по одной ПОХОЖЕЙ задаче (с другими числами, выражениями, но той же структуры).  
Сохрани строгую структуру JSON, включая поля: id, name, text, options, answer, topic, difficulty, id_year, var.
 Убедись, что ответ математически верен, а варианты ответов (options) содержат правильный ответ и правдоподобные дистракторы.

Исходные задачи:
${JSON.stringify(tasksToGenerate, null, 2)}

Теперь сгенерируй для каждой по одной новой задаче. Верни ТОЛЬКО JSON (массив объектов), без пояснений.
        `;

        if (!process.env.GROQ_API_KEY) {
            throw new Error('GROQ_API_KEY не задан в .env.local');
        }

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'groq/compound',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7,
                max_tokens: 4000,
            }),
        });

        if (!response.ok) {
            const errorData = await response.text();
            let errorMessage = `HTTP ${response.status}`;
            try {
                const errorJson = JSON.parse(errorData);
                errorMessage = errorJson.error?.message || JSON.stringify(errorJson);
            } catch {
                errorMessage = errorData || 'Нет данных об ошибке';
            }
            throw new Error(`Groq API вернул ошибку: ${errorMessage}`);
        }

        const data = await response.json();
        const generatedText = data.choices[0]?.message?.content;
        if (!generatedText) {
            throw new Error('Пустой ответ от модели');
        }

        const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            throw new Error('Не удалось найти JSON в ответе модели');
        }

        let generatedTasks;
        try {
            generatedTasks = JSON.parse(jsonMatch[0]);
        } catch {
            throw new Error('Ответ модели не является валидным JSON');
        }

        if (!Array.isArray(generatedTasks) || generatedTasks.length !== tasksToGenerate.length) {
            throw new Error(`Ожидалось ${tasksToGenerate.length} задач, получено ${generatedTasks?.length}`);
        }

        for (const task of generatedTasks) {
            const requiredFields = ['id', 'name', 'text', 'options', 'answer', 'topic', 'difficulty', 'id_year', 'var'];
            for (const field of requiredFields) {
                if (!task[field]) {
                    throw new Error(`Отсутствует поле ${field} в задаче ${task.name}`);
                }
            }
        }

        return NextResponse.json({ success: true, generatedTasks });
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';
        console.error('Ошибка генерации:', errorMessage);
        return NextResponse.json(
            { success: false, error: errorMessage },
            { status: 500 }
        );
    }
}