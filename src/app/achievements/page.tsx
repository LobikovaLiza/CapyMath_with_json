"use client";
import HeadPage from "../components/header/HeadPage";
import { useAuth } from "../context/AuthContext";
import { useDataAchievements } from "../hooks/useAchievements/useDataAchievements";
import { useDataAvatars } from "../hooks/useAvatars/useDataAvatars";
import { Trophy, CheckCircle, Circle, Loader2, Award } from "lucide-react";

export default function AchievementsPage() {
    const { user } = useAuth();
    const { achievementsData } = useDataAchievements();
    const { avatarsData } = useDataAvatars();

    const handleAvatar = (avatarId: string) => {
        const avatar = avatarsData?.find((item) => item.id === avatarId);
        return avatar?.name;
    };

    const isCompleted = (achievementId: string) => {
        return user?.achievements?.includes(achievementId) || false;
    };

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка достижений...</span>
                </div>
            </div>
        );
    }

    const completedCount = achievementsData?.filter(a => isCompleted(a.id)).length || 0;
    const totalCount = achievementsData?.length || 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />

            <div className="pt-24 pb-12 px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 shadow-lg shadow-purple-300/50 mb-4">
                            <Trophy className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Достижения
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Ваш прогресс: {completedCount} из {totalCount}
                        </p>
                        {/* Прогресс-бар */}
                        <div className="w-64 h-2 bg-gray-200/70 rounded-full mx-auto mt-4 backdrop-blur-sm">
                            <div
                                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                                style={{ width: `${(completedCount / totalCount) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* Сетка достижений */}
                    <div className="grid gap-4">
                        {achievementsData?.map((achievement) => {
                            const completed = isCompleted(achievement.id);
                            const avatarName = handleAvatar(achievement.avard);

                            return (
                                <div
                                    key={achievement.id}
                                    className={`group relative bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg border transition-all duration-300 hover:shadow-xl ${completed
                                        ? "border-green-300/50 shadow-green-100/30"
                                        : "border-gray-200/50"
                                        }`}
                                >
                                    <div className="flex flex-col sm:flex-row items-start gap-4 p-5">
                                        {/* Аватар награды */}
                                        <div className="relative flex-shrink-0">
                                            <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 ${completed ? "border-green-400" : "border-gray-300"
                                                }`}>
                                                <img
                                                    src={`/avatars/${avatarName}`}
                                                    alt={achievement.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            {completed && (
                                                <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1 shadow-md">
                                                    <CheckCircle className="w-5 h-5 text-white" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Информация о достижении */}
                                        <div className="flex-1">
                                            <h3 className="text-xl font-semibold text-gray-800 mb-1">
                                                {achievement.name}
                                            </h3>
                                            <p className="text-gray-600 text-sm mb-3">
                                                {achievement.condition}
                                            </p>

                                            {/* Статус */}
                                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${completed
                                                ? "bg-green-100/70 text-green-800 border border-green-200"
                                                : "bg-gray-100/70 text-gray-600 border border-gray-200"
                                                }`}>
                                                {completed ? (
                                                    <>
                                                        <CheckCircle className="w-4 h-4" />
                                                        Выполнено
                                                    </>
                                                ) : (
                                                    <>
                                                        <Circle className="w-4 h-4" />
                                                        Не выполнено
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Иконка для награды */}
                                        {completed && (
                                            <div className="absolute top-3 right-3 text-amber-400">
                                                <Award className="w-6 h-6" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Если достижений нет */}
                    {achievementsData?.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>Пока нет доступных достижений</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}