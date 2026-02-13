
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Students from './components/Students';
import Fees from './components/Fees';
import Staff from './components/Staff';
import Committee from './components/Committee';
import AttendanceScanner from './components/AttendanceScanner';
import Library from './components/Library';
import Academics from './components/Academics';
import IdLookup from './components/IdLookup';
import Header from './components/Header';
import { useSchoolData } from './hooks/useSchoolData';
import ToastContainer from './components/ToastContainer';
import Events from './components/Events';
import Settings from './components/Settings';
import Login from './components/Login';

export type ViewType = 'Dashboard' | 'Students' | 'Fees' | 'Staff' | 'Committee' | 'Attendance' | 'Library' | 'Academics' | 'IdLookup' | 'Events' | 'Settings';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('Dashboard');
  const { settings, isAuthenticated } = useSchoolData();

  if (!isAuthenticated) {
    return (
      <div className={settings.theme}>
        <Login />
        <ToastContainer />
      </div>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case 'Dashboard':
        return <Dashboard setCurrentView={setCurrentView} />;
      case 'Students':
        return <Students />;
      case 'Fees':
        return <Fees />;
      case 'Staff':
        return <Staff />;
      case 'Committee':
        return <Committee />;
      case 'Attendance':
        return <AttendanceScanner />;
      case 'Library':
        return <Library />;
      case 'Academics':
        return <Academics />;
      case 'IdLookup':
        return <IdLookup />;
      case 'Events':
        return <Events />;
      case 'Settings':
        return <Settings />;
      default:
        return <Dashboard setCurrentView={setCurrentView} />;
    }
  };

  return (
    <div className={settings.theme}>
      <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
        <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header currentView={currentView} setCurrentView={setCurrentView} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {renderView()}
          </main>
        </div>
        <ToastContainer />
      </div>
    </div>
  );
};

export default App;
