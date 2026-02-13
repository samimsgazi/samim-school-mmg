
import React from 'react';
import { ViewType } from '../App';
import { DashboardIcon, StudentsIcon, FeesIcon, StaffIcon, CommitteeIcon, AttendanceIcon, LibraryIcon, AcademicsIcon, IdLookupIcon, EventsIcon, SettingsIcon } from './icons';
import { useSchoolData } from '../hooks/useSchoolData';
import { translations } from '../translations';

interface SidebarProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  const { settings } = useSchoolData();
  const t = translations[settings.language];

  const navItems: { name: ViewType; label: string; icon: React.ReactElement }[] = [
    { name: 'Dashboard', label: t.dashboard, icon: <DashboardIcon /> },
    { name: 'Students', label: t.students, icon: <StudentsIcon /> },
    { name: 'Fees', label: t.fees, icon: <FeesIcon /> },
    { name: 'Staff', label: t.staff, icon: <StaffIcon /> },
    { name: 'Committee', label: t.committee, icon: <CommitteeIcon /> },
    { name: 'Academics', label: t.academics, icon: <AcademicsIcon /> },
    { name: 'Attendance', label: t.attendance, icon: <AttendanceIcon /> },
    { name: 'Library', label: t.library, icon: <LibraryIcon /> },
    { name: 'IdLookup', label: t.idLookup, icon: <IdLookupIcon /> },
    { name: 'Events', label: t.events, icon: <EventsIcon /> },
  ];

  return (
    <aside className="w-16 md:w-64 bg-white dark:bg-gray-800 text-gray-800 dark:text-white flex flex-col transition-all duration-300">
      <div className="flex items-center justify-center h-20 border-b border-gray-200 dark:border-gray-700">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path d="M12 14l9-5-9-5-9 5 9 5z" />
            <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
        <h1 className="hidden md:block text-2xl font-bold ml-2">Samim</h1>
      </div>
      <nav className="flex-1 px-2 md:px-4 py-4 space-y-2">
        {navItems.map(item => (
          <button
            key={item.name}
            onClick={() => setCurrentView(item.name)}
            className={`flex items-center w-full p-3 rounded-lg transition-colors duration-200 ${
              currentView === item.name
                ? 'bg-indigo-500 text-white'
                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {item.icon}
            <span className="hidden md:inline-block ml-4 font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="px-2 md:px-4 py-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setCurrentView('Settings')}
            className={`flex items-center w-full p-3 rounded-lg transition-colors duration-200 ${
              currentView === 'Settings'
                ? 'bg-indigo-500 text-white'
                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <SettingsIcon />
            <span className="hidden md:inline-block ml-4 font-medium">{t.settings}</span>
          </button>
      </div>
    </aside>
  );
};

export default Sidebar;
