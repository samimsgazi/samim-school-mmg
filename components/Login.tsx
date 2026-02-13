
import React, { useState } from 'react';
import { useSchoolData } from '../hooks/useSchoolData';
import { translations } from '../translations';

const Login: React.FC = () => {
  const { login, settings, setLanguage } = useSchoolData();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const t = translations[settings.language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
        const success = login(username, password);
        if (!success) {
            setError(settings.language === 'bn' ? 'ভুল নাম বা পাসওয়ার্ড। admin/admin ব্যবহার করে দেখুন।' : 'Invalid username or password. Try admin/admin.');
            setIsLoading(false);
        }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="w-full max-w-md bg-white/90 dark:bg-gray-800/90 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden transform transition-all">
        <div className="p-8">
          <div className="flex justify-end mb-4">
              <div className="inline-flex rounded-md shadow-sm">
                  <button 
                    onClick={() => setLanguage('en')}
                    className={`px-3 py-1 text-xs font-medium rounded-l-lg border transition-colors ${settings.language === 'en' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600'}`}
                  >
                      EN
                  </button>
                  <button 
                    onClick={() => setLanguage('bn')}
                    className={`px-3 py-1 text-xs font-medium rounded-r-lg border transition-colors ${settings.language === 'bn' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600'}`}
                  >
                      বাংলা
                  </button>
              </div>
          </div>

          <div className="text-center mb-8">
             <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 dark:bg-indigo-900/50 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M12 14l9-5-9-5-9 5 9 5z" />
                    <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
             </div>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">Samim School</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">{t.welcomePortal}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.username}</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-white outline-none transition-all"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.password}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 dark:text-white outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm p-3 rounded-lg text-center animate-pulse">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 rounded-lg text-white font-bold text-lg shadow-lg transform transition-all hover:scale-[1.02] active:scale-[0.98] ${
                isLoading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t.authenticating}
                </div>
              ) : t.signIn}
            </button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
                {t.authorizedOnly} <br/>
                {t.forgotPassword}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
