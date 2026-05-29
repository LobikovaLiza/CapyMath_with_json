export interface ChapterInterface {
    id: string,
    name: string,
    section: string
}

export interface YearTestsInterface {
    id: string,
    type: string,
    year: string,
    number_options: number
}

export interface ChapterGradeInterface {
    chapter_id: string,
    student_id: string,
    decided: boolean,
    grade_for_lesson: number,
    grade_for_lesson_given_all: number,
    lessons_info: LessonsInfoInterface[],
    id: string,
}

export interface YearsGradeInterface {
    id: string,
    year: string,
    type: string,
    student_id: string,
    grade_for_test: number,
    grade_for_test_given_all: number
}

export interface OptionsInterface {
    id: number,
    latex: string
}

export interface TasksInterface {
    id: string,
    name: string,
    text: string,
    options: OptionsInterface[],
    answer: string,
    topic: string[],
    difficulty: string,
    id_year: string,
    var: number
}
export interface LessonInterface {
    lesson: number,
    tasks: TasksInterface[]
}

export interface LessonsInfoInterface {
    id: string,
    grade_for_level: number | null
    grade_for_level_given_all: number | null
}

export interface BaseUser {
    id: string;
    email: string;
    name: string;
    password: string;
    role: string;
    avatar: string;
}

export interface StudentInterface {
    id: string,
    email: string;
    name: string,
    password: string,
    role: string;
    rang: string;
    avatar: string;
    cheack: number,
    weekly_cheack: number
    achievements: string[]
}

export interface TeacherInterface {
    id: string,
    email: string;
    name: string,
    password: string,
    role: string
    avatar: string;
}

export interface UpdateGradeResult {
    success: boolean;
    error?: string;
    data?: any;
    gradeData: GradesInterface | null;
    chapterData: ChapterInterface | null;
}

export interface NewGroupsResult {
    success: boolean;
    error?: string;
    gropData?: GroupsInterface | null;
}

export interface NewStudentGroupsResul {
    success: boolean;
    error?: string;
    gropData?: GroupsInterface | null;
}

export interface HomeworkInterface {
    id: string,
    id_chapter: string,
    difficulty: string,
    id_year: string
}

export interface GroupsInterface {
    id: string;
    id_teacher: string;
    id_student: string[];
    name: string;
    description: string;
    homeworks: HomeworkInterface[];
}

export interface GradesInterface {
    id: string;
    id_chapter: string | null,
    difficulty: string | null,
    var: number | null,
    id_year: string,
    id_student: string,
    grade: number | null;
}

export interface MessagesInterface {
    id: string,
    recipient_id: string,
    recipient_role: string,
    sender_id: string,
    sender_name: string,
    sender_role: string,
    type: string
}

export interface MessageResult {
    success: boolean;
    error?: string;
    messageData: MessagesInterface | null;
}

export interface AvatarInterface {
    id: string,
    name: string
}

export interface AchievementInterface {
    id: string,
    name: string,
    condition: string,
    type: string,
    avard: string
}

export interface ForumMessagesInterface {
    id: string,
    id_user: string,
    user_name: string,
    role_user: string,
    is_anonim: boolean,
    type: string,
    name: string,
    description: string,
    like: string[],
    dislike: string[],
    date: string;
}

export interface ForumAnswersInterface {
    id: string,
    id_message: string,
    id_user: string,
    role_user: string,
    is_anonim: boolean,
    text: string,
    like: string[],
    dislike: string[],
    date: string;
}

export interface HomeworkItem {
    id_chapter: string;
    difficulty: string;
    id_year: string;
}