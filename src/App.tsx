import { useState } from 'react';
import { TacticalMap } from './components/Map/TacticalMap';
import { HangarStatus } from './components/Sidebar/HangarStatus';
import { MissionPanel } from './components/Sidebar/MissionPanel';
import { VideoGallery } from './components/Sidebar/VideoGallery';
import { HistoryPanel } from './components/Sidebar/HistoryPanel';
import { AnalyticsPanel } from './components/Sidebar/AnalyticsPanel';
import { TelemetryPanel } from './components/Telemetry/TelemetryPanel';
import { PreFlightCheck } from './components/Telemetry/PreFlightCheck';
import { LiveFeed } from './components/Video/LiveFeed';
import { WeatherWidget } from './components/Widgets/WeatherWidget';
import { StatusBar } from './components/Footer/StatusBar';
import { EmergencyControls } from './components/Footer/EmergencyControls';
import { PerformanceToggle } from './components/Footer/PerformanceToggle';
import { useFlightSimulation } from './hooks/useFlightSimulation';
import { useAppStore } from './store/appStore';
import { ToggleLeft, ToggleRight, Map, Video, History, BarChart3 } from 'lucide-react';
import clsx from 'clsx';

type SidebarTab = 'missions' | 'video' | 'history' | 'analytics';

function App() {
  // Initialize flight simulation
  useFlightSimulation();

  const { demoMode, setDemoMode } = useAppStore();
  const [activeTab, setActiveTab] = useState<SidebarTab>('missions');

  return (
    <div className="h-screen w-screen overflow-hidden bg-tactical-bg relative">
      {/* Background Map */}
      <TacticalMap />

      {/* Left Sidebar */}
      <div className="absolute top-4 left-4 bottom-20 w-80 flex flex-col gap-3 z-10 overflow-hidden">
        {/* Hangar Status */}
        <HangarStatus />
        
        {/* Navigation Tabs */}
        <div className="flex bg-slate-900/80 backdrop-blur rounded-lg p-1 border border-slate-700/50">
          <button
            onClick={() => setActiveTab('missions')}
            className={clsx(
              "flex-1 flex items-center justify-center py-2 rounded-md transition-all text-xs font-medium gap-1.5",
              activeTab === 'missions' 
                ? "bg-tactical-blue text-white shadow-lg shadow-blue-500/20" 
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
            title="Missioni"
          >
            <Map className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTab('video')}
            className={clsx(
              "flex-1 flex items-center justify-center py-2 rounded-md transition-all text-xs font-medium gap-1.5",
              activeTab === 'video' 
                ? "bg-tactical-amber text-black shadow-lg shadow-amber-500/20" 
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
            title="Video"
          >
            <Video className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={clsx(
              "flex-1 flex items-center justify-center py-2 rounded-md transition-all text-xs font-medium gap-1.5",
              activeTab === 'history' 
                ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20" 
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
            title="Cronologia"
          >
            <History className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={clsx(
              "flex-1 flex items-center justify-center py-2 rounded-md transition-all text-xs font-medium gap-1.5",
              activeTab === 'analytics' 
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20" 
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
            title="Analytics"
          >
            <BarChart3 className="w-4 h-4" />
          </button>
        </div>
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col relative">
          <div className={clsx("absolute inset-0 transition-opacity duration-300", activeTab === 'missions' ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none")}>
            <MissionPanel />
          </div>
          <div className={clsx("absolute inset-0 transition-opacity duration-300", activeTab === 'video' ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none")}>
            <VideoGallery />
          </div>
          <div className={clsx("absolute inset-0 transition-opacity duration-300", activeTab === 'history' ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none")}>
            <HistoryPanel />
          </div>
          <div className={clsx("absolute inset-0 transition-opacity duration-300", activeTab === 'analytics' ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none")}>
            <AnalyticsPanel />
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="absolute top-4 right-4 w-72 flex flex-col gap-4 z-10">
        {/* Live Feed */}
        <LiveFeed />
        
        {/* Telemetry */}
        <TelemetryPanel />
        
        {/* Pre-Flight Check */}
        <PreFlightCheck />
        
        {/* Weather */}
        <WeatherWidget />
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="tactical-panel px-4 py-3 flex items-center justify-between gap-4">
          {/* Demo Mode Toggle */}
          <button
            onClick={() => setDemoMode(!demoMode)}
            className={clsx(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all',
              demoMode ? 'bg-tactical-green/20' : 'bg-slate-800'
            )}
          >
            {demoMode ? (
              <ToggleRight className="w-5 h-5 text-tactical-green" />
            ) : (
              <ToggleLeft className="w-5 h-5 text-slate-500" />
            )}
            <span className={clsx(
              'text-sm font-medium',
              demoMode ? 'text-tactical-green' : 'text-slate-500'
            )}>
              Demo
            </span>
          </button>

          {/* Performance Toggle */}
          <PerformanceToggle />

          {/* Status Bar */}
          <StatusBar />
          
          {/* Emergency Controls */}
          <EmergencyControls />
        </div>
      </div>

      {/* Title Badge */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <div className="tactical-panel px-4 py-2 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-tactical-green/20 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-tactical-green" fill="currentColor">
              <path d="M12 2L4 8l8 4 8-4-8-6z"/>
              <path d="M4 12l8 4 8-4M4 16l8 4 8-4" stroke="currentColor" strokeWidth="2" fill="none"/>
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-100 tracking-wide">SENTINEL C2</h1>
            <p className="text-xs text-slate-500">Command & Control</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
