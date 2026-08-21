import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { FileViewer } from './components/FileViewer';
import { LiveSimulator } from './components/LiveSimulator';
import { DeploymentGuide } from './components/DeploymentGuide';
import { ArchitectureView } from './components/ArchitectureView';

export default function App() {
  const [activeTab, setActiveTab] = useState<'code' | 'simulator' | 'deployment' | 'architecture'>('code');
  const [activeProject, setActiveProject] = useState<'proj1' | 'proj2'>('proj1');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeProject={activeProject}
        setActiveProject={setActiveProject}
      />

      {/* Main View Area */}
      <main className="flex-grow">
        {activeTab === 'code' && (
          <FileViewer
            activeProject={activeProject}
            setActiveProject={setActiveProject}
          />
        )}

        {activeTab === 'simulator' && (
          <LiveSimulator />
        )}

        {activeTab === 'deployment' && (
          <DeploymentGuide />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureView />
        )}
      </main>

      {/* Sticky Bottom Bar with Quick Switcher */}
      <footer className="bg-slate-900/90 backdrop-blur-sm border-t border-slate-800/80 py-3 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2 font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-slate-300">Project 1: python-api-backend (Flask API)</span>
            <span className="text-slate-600">&bull;</span>
            <span className="text-slate-300">Project 2: product-api-client (Flask Client)</span>
          </div>

          <div className="text-[11px] text-slate-500 font-mono">
            Python 3.11 &bull; SQLite &bull; Flask-SQLAlchemy &bull; Bootstrap 5 &bull; Render &bull; GitHub
          </div>
        </div>
      </footer>
    </div>
  );
}
