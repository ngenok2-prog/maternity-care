import { AppProvider, useApp } from '@/context/AppContext';
import { Dashboard } from '@/components/Dashboard';
import { NewEntryForm } from '@/components/NewEntryForm';
import { Records } from '@/components/Records';
import { Analytics } from '@/components/Analytics';
import { Hospitals } from '@/components/Hospitals';
import { Settings } from '@/components/Settings';
import { 
  LayoutDashboard, 
  PlusCircle, 
  FileText, 
  BarChart3, 
  Building2, 
  Settings as SettingsIcon,
  Menu,
  X,
  ChevronDown,
  Baby,
  Heart,
  AlertCircle,
  Loader2
} from 'lucide-react';
import React, { useState, Suspense, useCallback, useMemo } from 'react';
import { ViewMode, VIEW_MODES } from '@/types';

// Loading component for Suspense fallback
function LoadingSpinner() {
  return (
    <div className="flex h-64 items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
      <span className="ml-2 text-gray-600">Loading...</span>
    </div>
  );
}

// Error boundary component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-6">
          <AlertCircle className="h-12 w-12 text-red-500" />
          <h3 className="mt-4 text-lg font-semibold text-red-700">Something went wrong</h3>
          <p className="mt-2 text-sm text-red-600">{this.state.error?.message || 'An unexpected error occurred'}</p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Navigation item type with proper typing
interface NavigationItem {
  id: ViewMode;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

// View components map for cleaner routing
const VIEW_COMPONENTS: Record<ViewMode, React.ComponentType> = {
  [VIEW_MODES.DASHBOARD]: Dashboard,
  [VIEW_MODES.NEW_ENTRY]: NewEntryForm,
  [VIEW_MODES.RECORDS]: Records,
  [VIEW_MODES.ANALYTICS]: Analytics,
  [VIEW_MODES.HOSPITALS]: Hospitals,
  [VIEW_MODES.SETTINGS]: Settings,
};

function AppContent() {
  const { currentView, setCurrentView, selectedHospitalId, setSelectedHospitalId, hospitals, dateRange, setDateRange, currentUser, dateRangeError, isLoading } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Type-safe navigation using VIEW_MODES constant
  const navigation: NavigationItem[] = useMemo(() => [
    { id: VIEW_MODES.DASHBOARD, name: 'Dashboard', icon: LayoutDashboard },
    { id: VIEW_MODES.NEW_ENTRY, name: 'New Entry', icon: PlusCircle },
    { id: VIEW_MODES.RECORDS, name: 'Records', icon: FileText },
    { id: VIEW_MODES.ANALYTICS, name: 'Analytics', icon: BarChart3 },
    { id: VIEW_MODES.HOSPITALS, name: 'Hospitals', icon: Building2 },
    { id: VIEW_MODES.SETTINGS, name: 'Settings', icon: SettingsIcon },
  ], []);

  // Memoized navigation handler
  const handleNavigation = useCallback((viewId: ViewMode) => {
    setCurrentView(viewId);
    setSidebarOpen(false);
  }, [setCurrentView]);

  // Memoized date change handlers with validation
  const handleStartDateChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange({ ...dateRange, start: e.target.value });
  }, [dateRange, setDateRange]);

  const handleEndDateChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange({ ...dateRange, end: e.target.value });
  }, [dateRange, setDateRange]);

  // Render content using the components map - more scalable approach
  const renderContent = useCallback(() => {
    const ViewComponent = VIEW_COMPONENTS[currentView] || VIEW_COMPONENTS[VIEW_MODES.DASHBOARD];
    return (
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner />}>
          <ViewComponent />
        </Suspense>
      </ErrorBoundary>
    );
  }, [currentView]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-white shadow-lg transition-transform duration-200 lg:static lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg shadow-rose-200">
              <Baby className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-gray-900">MaterniCare</h1>
              <p className="text-xs text-gray-500">Reporting System</p>
            </div>
          </div>
          <button 
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4" role="navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.id)}
              aria-current={currentView === item.id ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                currentView === item.id
                  ? 'bg-rose-50 text-rose-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon className={`h-5 w-5 ${
                currentView === item.id ? 'text-rose-600' : 'text-gray-400'
              }`} />
              {item.name}
            </button>
          ))}
        </nav>

        {/* User Info */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
              {currentUser.name.charAt(0)}
            </div>
            <div className="flex-1 truncate">
              <p className="truncate text-sm font-medium text-gray-900">{currentUser.name}</p>
              <p className="truncate text-xs text-gray-500">{currentUser.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6 text-gray-600" />
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <Heart className="h-5 w-5 text-rose-500" />
              <span className="text-sm font-medium text-gray-700">Maternal & Neonatal Health</span>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3">
            {/* Hospital Selector with enhanced accessibility */}
            <div className="relative">
              <label htmlFor="hospital-selector" className="sr-only">Select Hospital</label>
              <select
                id="hospital-selector"
                value={selectedHospitalId}
                onChange={(e) => setSelectedHospitalId(e.target.value)}
                aria-label="Select hospital to filter data"
                className="appearance-none rounded-lg border border-gray-300 bg-white py-2 pl-3 pr-8 text-sm text-gray-700 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
              >
                <option value="all">All Hospitals</option>
                {hospitals.map((hospital) => (
                  <option key={hospital.id} value={hospital.id}>
                    {hospital.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            </div>

            {/* Date Range with validation */}
            <div className="hidden flex-col gap-1 md:flex">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={handleStartDateChange}
                    max={dateRange.end}
                    aria-label="Start date"
                    aria-describedby={dateRangeError ? "date-error" : undefined}
                    className={`rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      dateRangeError 
                        ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                        : 'border-gray-300 focus:border-rose-500 focus:ring-rose-200'
                    }`}
                  />
                </div>
                <span className="text-gray-400">to</span>
                <div className="relative">
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={handleEndDateChange}
                    min={dateRange.start}
                    aria-label="End date"
                    aria-describedby={dateRangeError ? "date-error" : undefined}
                    className={`rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      dateRangeError 
                        ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-200' 
                        : 'border-gray-300 focus:border-rose-500 focus:ring-rose-200'
                    }`}
                  />
                </div>
              </div>
              {dateRangeError && (
                <p id="date-error" className="flex items-center gap-1 text-xs text-red-600" role="alert">
                  <AlertCircle className="h-3 w-3" />
                  {dateRangeError}
                </p>
              )}
            </div>
          </div>
        </header>

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80">
            <LoadingSpinner />
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          {renderContent()}
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white px-4 py-3 text-center text-xs text-gray-500">
          <p>MaterniCare Reporting System • WHO Standards Compliant • © 2024</p>
        </footer>
      </div>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}