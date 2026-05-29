"use client";
import { FormEvent, useState } from "react";
import HeadPage from "../components/header/HeadPage";
import { useAuth } from "../context/AuthContext";
import { useDataAvatars } from "../hooks/useAvatars/useDataAvatars";
import { useNewAvatar } from "../hooks/useUser/useNewAvatar";
import { useNewName } from "../hooks/useUser/useNewName";
import { useNewPassword } from "../hooks/useUser/useNewPassword";
import { useDataAchievements } from "../hooks/useAchievements/useDataAchievements";
import { User, Lock, Image, Save, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export default function ProfilePage() {
    const { user, updateUser } = useAuth();
    const { avatarsData } = useDataAvatars();
    const [activeAvatar, setActiveAvatar] = useState<number>(0);
    const { newAvatar } = useNewAvatar();
    const { newName } = useNewName();
    const { newPassword } = useNewPassword();
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [loadingAvatar, setLoadingAvatar] = useState(false);
    const [loadingName, setLoadingName] = useState(false);
    const [loadingPassword, setLoadingPassword] = useState(false);
    const { achievementsData } = useDataAchievements();

    const clearMessages = () => {
        setError("");
        setSuccess("");
    };

    async function handleAvatar() {
        clearMessages();
        if (!avatarsData || !avatarsData[activeAvatar]) return;

        if (avatarsData[activeAvatar].name === user.avatar) {
            setError("Этот аватар уже используется");
            return;
        }

        setLoadingAvatar(true);
        const role = user.role === "student" ? "Students" : "Teachers";
        try {
            const result = await newAvatar(user.id, role, avatarsData[activeAvatar].name);
            if (result.success && result.updatedUser) {
                updateUser({ avatar: result.updatedUser.avatar });
                setSuccess("Аватар успешно обновлён");
            } else {
                setError("Не удалось обновить аватар");
            }
        } catch (error) {
            setError("Ошибка при обновлении аватара");
            console.error(error);
        } finally {
            setLoadingAvatar(false);
        }
    }

    async function handleName(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        clearMessages();
        const formData = new FormData(event.currentTarget);
        const name = formData.get("name") as string;

        if (!name) {
            setError("Пожалуйста, заполните поле имени");
            return;
        }

        if (user.name === name) {
            setError("Это имя уже используется");
            return;
        }

        setLoadingName(true);
        const role = user.role === "student" ? "Students" : "Teachers";
        try {
            const result = await newName(user.id, role, name);
            if (result.success && result.updatedUser) {
                updateUser({ name: result.updatedUser.name });
                setSuccess("Имя успешно обновлено");
            } else {
                setError("Не удалось обновить имя");
            }
        } catch (error) {
            setError("Ошибка при обновлении имени");
            console.error(error);
        } finally {
            setLoadingName(false);
        }
    }

    async function handlePassword(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        clearMessages();
        const formData = new FormData(event.currentTarget);
        const password = formData.get("password") as string;
        const password2 = formData.get("password2") as string;

        if (!password) {
            setError("Пожалуйста, заполните поле пароля");
            return;
        }

        if (password !== password2) {
            setError("Пароли не совпадают");
            return;
        }

        if (user.password === password) {
            setError("Новый пароль должен отличаться от текущего");
            return;
        }

        setLoadingPassword(true);
        const role = user.role === "student" ? "Students" : "Teachers";
        try {
            const result = await newPassword(user.id, role, password);
            if (result.success && result.updatedUser) {
                updateUser({ password: result.updatedUser.password });
                setSuccess("Пароль успешно обновлён");
                (event.target as HTMLFormElement).reset();
            } else {
                setError("Не удалось обновить пароль");
            }
        } catch (error) {
            setError("Ошибка при обновлении пароля");
            console.error(error);
        } finally {
            setLoadingPassword(false);
        }
    }

    // Исправленная функция isAvard с защитой от undefined
    const isAvard = (avatarId: string) => {
        const achievement = achievementsData?.find((item) => item.avard === avatarId);
        // Если нет достижения – аватар доступен всегда
        if (!achievement) return true;

        // Для учителя может не быть поля achievements – тогда доступен любой аватар
        if (user?.role === "teacher") return true;

        // Для студента проверяем, есть ли достижение в его списке
        if (user?.achievements && user.achievements.includes(achievement.id)) {
            return true;
        }
        return false;
    };

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
                <div className="flex items-center gap-3 text-gray-600">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xl">Загрузка профиля...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            <HeadPage />

            <div className="pt-24 pb-12 px-4">
                <div className="max-w-3xl mx-auto">
                    {/* Заголовок */}
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-800 to-pink-700 bg-clip-text text-transparent">
                            Настройки профиля
                        </h1>
                        <p className="text-gray-600 mt-2">Измените личные данные и аватар</p>
                    </div>

                    {/* Сообщения об ошибке/успехе */}
                    {(error || success) && (
                        <div className={`mb-6 p-4 rounded-2xl backdrop-blur-sm flex items-center gap-3 ${error
                            ? "bg-red-100/70 text-red-700 border border-red-200"
                            : "bg-green-100/70 text-green-700 border border-green-200"
                            }`}>
                            {error ? <AlertCircle className="w-5 h-5 flex-shrink-0" /> : <CheckCircle2 className="w-5 h-5 flex-shrink-0" />}
                            <span>{error || success}</span>
                        </div>
                    )}

                    {/* Основная карточка */}
                    <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl shadow-purple-200/40 border border-white/50 p-6 md:p-8 space-y-8">

                        {/* Секция имени */}
                        <form onSubmit={handleName} className="space-y-4">
                            <div className="flex items-center gap-3 text-gray-700">
                                <div className="bg-purple-100 p-2 rounded-xl">
                                    <User className="w-5 h-5 text-purple-600" />
                                </div>
                                <h2 className="text-xl font-semibold">Имя пользователя</h2>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <input
                                    name="name"
                                    defaultValue={user.name}
                                    type="text"
                                    className="flex-1 bg-gray-50/80 border border-gray-200 rounded-2xl px-5 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all"
                                />
                                <button
                                    type="submit"
                                    disabled={loadingName}
                                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium px-6 py-3 rounded-2xl shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loadingName ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                    Сохранить
                                </button>
                            </div>
                        </form>

                        {/* Секция пароля */}
                        <form onSubmit={handlePassword} className="space-y-4 pt-4 border-t border-gray-200/50">
                            <div className="flex items-center gap-3 text-gray-700">
                                <div className="bg-purple-100 p-2 rounded-xl">
                                    <Lock className="w-5 h-5 text-purple-600" />
                                </div>
                                <h2 className="text-xl font-semibold">Пароль</h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-3">
                                <input
                                    name="password"
                                    placeholder="Новый пароль"
                                    type="password"
                                    className="bg-gray-50/80 border border-gray-200 rounded-2xl px-5 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all"
                                />
                                <input
                                    name="password2"
                                    placeholder="Повторите пароль"
                                    type="password"
                                    className="bg-gray-50/80 border border-gray-200 rounded-2xl px-5 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loadingPassword}
                                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium px-6 py-3 rounded-2xl shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loadingPassword ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                Обновить пароль
                            </button>
                        </form>

                        {/* Секция аватара */}
                        <div className="space-y-4 pt-4 border-t border-gray-200/50">
                            <div className="flex items-center gap-3 text-gray-700">
                                <div className="bg-purple-100 p-2 rounded-xl">
                                    <Image className="w-5 h-5 text-purple-600" />
                                </div>
                                <h2 className="text-xl font-semibold">Аватар</h2>
                            </div>

                            {/* Сетка аватаров */}
                            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                                {avatarsData?.map((avatar, i) => {
                                    const unlocked = isAvard(avatar.id);
                                    return (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => unlocked && setActiveAvatar(i)}
                                            disabled={!unlocked}
                                            className={`relative rounded-2xl overflow-hidden transition-all duration-200 ${unlocked
                                                ? "cursor-pointer hover:scale-105 active:scale-95"
                                                : "cursor-not-allowed opacity-50 grayscale"
                                                } ${activeAvatar === i && unlocked
                                                    ? "ring-4 ring-purple-500 ring-offset-2"
                                                    : "ring-2 ring-gray-200/50"
                                                }`}
                                        >
                                            <img
                                                src={`/avatars/${avatar.name}`}
                                                alt={`Avatar ${i}`}
                                                className="w-full aspect-square object-cover"
                                            />
                                            {!unlocked && (
                                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                                    <Lock className="w-5 h-5 text-white" />
                                                </div>
                                            )}
                                            {activeAvatar === i && unlocked && (
                                                <div className="absolute bottom-1 right-1 bg-purple-500 rounded-full p-0.5">
                                                    <CheckCircle2 className="w-4 h-4 text-white" />
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Кнопка сохранения аватара или сообщение о недоступности */}
                            {(() => {
                                const selectedAvatar = avatarsData?.[activeAvatar];
                                if (!selectedAvatar) return null;
                                const unlocked = isAvard(selectedAvatar.id);
                                if (user.role === "student" && !unlocked) {
                                    return (
                                        <p className="bg-amber-50/70 backdrop-blur-sm rounded-2xl p-4 border border-amber-200 text-amber-800">
                                            Достижение для получения данной аватарки не выполнено
                                        </p>
                                    );
                                }
                                return (
                                    <button
                                        onClick={handleAvatar}
                                        disabled={loadingAvatar}
                                        className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium px-6 py-3 rounded-2xl shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        {loadingAvatar ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                        Сохранить аватар
                                    </button>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}