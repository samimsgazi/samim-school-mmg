
import React from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { SunIcon, MoonIcon } from './icons';
import { translations } from '../translations';

const Settings: React.FC = () => {
    const { settings, toggleTheme, setLanguage } = useSchoolData();
    const t = translations[settings.language];

    return (
        <div className="space-y-6">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold mb-4">{t.language}</h3>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg flex items-center justify-between">
                    <span className="font-medium">{t.selectLanguage}</span>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setLanguage('en')}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${settings.language === 'en' ? 'bg-indigo-500 text-white shadow-md' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border dark:border-gray-600'}`}
                        >
                            English
                        </button>
                        <button 
                            onClick={() => setLanguage('bn')}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${settings.language === 'bn' ? 'bg-indigo-500 text-white shadow-md' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border dark:border-gray-600'}`}
                        >
                            বাংলা
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold mb-4">{t.appearance}</h3>
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <span className="font-medium">{t.theme}</span>
                    <div className="flex items-center gap-2">
                        <SunIcon />
                        <button
                            onClick={toggleTheme}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                settings.theme === 'dark' ? 'bg-indigo-600' : 'bg-gray-200'
                            }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    settings.theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        </button>
                        <MoonIcon />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
