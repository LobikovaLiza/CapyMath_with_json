import { NextResponse } from 'next/server';
import { TasksInterface } from '@/app/lib/interface';

export async function POST(request: Request) {
    try {
        const { topics, difficulty, excludeYear, excludeId } = await request.json();

        const res = await fetch('http://localhost:3001/Tasks');
        const allTasks: TasksInterface[] = await res.json();

        let filtered = allTasks.filter(task => {
            if (task.id === excludeId) return false;
            if (task.id_year === excludeYear) return false;
            if (task.difficulty !== difficulty) return false;
            const hasMatchingTopic = task.topic.some(t => topics.includes(t));
            if (!hasMatchingTopic) return false;
            return true;
        });

        return NextResponse.json({ success: true, tasks: filtered });
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}