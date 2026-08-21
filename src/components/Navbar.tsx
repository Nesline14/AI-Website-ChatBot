import React from 'react';
import { 
  Server, 
  Layout, 
  Code2, 
  PlayCircle, 
  GitFork, 
  Download, 
  Layers,
  Sparkles,
  Zap,
  Boxes
} from 'lucide-react';
import { downloadBothProjectsZip } from '../utils/zipExport';
import { project1Files } from '../data/project1Files';
import { project2Files } from '../data/project2Files';

interface NavbarProps {
  activeTab: 'code' | 'simulator' | 'deployment' | 'architecture';
  setActiveTab: (tab: 'code' | 'simulator' | 'deployment' | 'architecture') => void;
  activeProject: 'proj1' | 'proj2';
  setActiveProject: (proj: 'proj1' | 'proj2') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  activeProject,
  setActiveProject
}) => {
  const [downloading, setDownloading] = React.useState(false);

  const handleDownloadAll = async () => {
    setDownloading(true);
    try {
      await downloadBothProjectsZip(project1Files, project2Files);
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <header className="bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 text-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title in Bento Style */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shadow-inner group">
              <Boxes className="w-5 h-5 text-cyan-400 transition group-hover:scale-110" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base sm:text-lg text-white tracking-tight">Flask Bento Ecosystem</span>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-mono uppercase tracking-wider">
                  2 Services
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block font-mono">
                Decoupled REST API + Authenticated Web Client
              </p>
            </div>
          </div>

          {/* Navigation Tabs - Bento Pill Layout */}
          <nav className="hidden md:flex items-center space-x-1.5 bg-slate-900/70 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('architecture')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'architecture'
                  ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Layout className="w-3.5 h-3.5" />
              <span>Bento Architecture</span>
            </button>

            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'code'
                  ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Source Files</span>
            </button>

            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'simulator'
                  ? 'bg-slate-800 text-indigo-400 border border-indigo-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Live Simulator</span>
            </button>

            <button
              onClick={() => setActiveTab('deployment')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'deployment'
                  ? 'bg-slate-800 text-amber-400 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Deploy Guide</span>
            </button>
          </nav>

          {/* Bento Quick Actions & Status Badges */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="hidden xl:flex items-center space-x-2">
              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-[10px] font-mono">
                P1: REST API
              </span>
              <span className="px-2.5 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-lg text-[10px] font-mono">
                P2: CLIENT
              </span>
            </div>

            <button
              onClick={handleDownloadAll}
              disabled={downloading}
              className="flex items-center space-x-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-medium px-3.5 py-1.5 rounded-xl transition shadow-sm disabled:opacity-50"
              title="Download full zip with all files for both projects"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading ? 'Zipping...' : 'Export ZIP'}</span>
            </button>
          </div>

        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden overflow-x-auto py-2 border-t border-slate-800 space-x-2 text-xs font-mono">
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1 rounded-lg shrink-0 border ${activeTab === 'architecture' ? 'bg-slate-800 text-cyan-400 border-cyan-500/40' : 'border-transparent text-slate-400'}`}
          >
            Architecture
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`px-3 py-1 rounded-lg shrink-0 border ${activeTab === 'code' ? 'bg-slate-800 text-emerald-400 border-emerald-500/40' : 'border-transparent text-slate-400'}`}
          >
            Source Files
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-3 py-1 rounded-lg shrink-0 border ${activeTab === 'simulator' ? 'bg-slate-800 text-indigo-400 border-indigo-500/40' : 'border-transparent text-slate-400'}`}
          >
            Live Simulator
          </button>
          <button
            onClick={() => setActiveTab('deployment')}
            className={`px-3 py-1 rounded-lg shrink-0 border ${activeTab === 'deployment' ? 'bg-slate-800 text-amber-400 border-amber-500/40' : 'border-transparent text-slate-400'}`}
          >
            Deploy Guide
          </button>
        </div>
      </div>
    </header>
  );
};
