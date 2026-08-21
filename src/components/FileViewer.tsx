import React, { useState } from 'react';
import { 
  Folder, 
  FileCode2, 
  Copy, 
  Check, 
  Download, 
  Search, 
  Terminal,
  FileText,
  Settings,
  Globe,
  Database,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { ProjectFile } from '../types';
import { project1Files } from '../data/project1Files';
import { project2Files } from '../data/project2Files';
import { downloadProjectZip } from '../utils/zipExport';

interface FileViewerProps {
  activeProject: 'proj1' | 'proj2';
  setActiveProject: (proj: 'proj1' | 'proj2') => void;
}

export const FileViewer: React.FC<FileViewerProps> = ({
  activeProject,
  setActiveProject
}) => {
  const currentFiles = activeProject === 'proj1' ? project1Files : project2Files;
  const currentProjectName = activeProject === 'proj1' ? 'python-api-backend' : 'product-api-client';
  const currentRepoName = activeProject === 'proj1' ? 'python-api-backend' : 'product-api-client';

  const [selectedFile, setSelectedFile] = useState<ProjectFile>(currentFiles[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Sync selected file when project switches
  React.useEffect(() => {
    const files = activeProject === 'proj1' ? project1Files : project2Files;
    setSelectedFile(files[0]);
    setSearchTerm('');
  }, [activeProject]);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadProject = async () => {
    setDownloading(true);
    try {
      await downloadProjectZip(currentProjectName, currentFiles);
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  };

  const filteredFiles = currentFiles.filter(f => 
    f.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFileIcon = (file: ProjectFile) => {
    if (file.path.endsWith('.py')) return <FileCode2 className="w-4 h-4 text-emerald-400" />;
    if (file.path.endsWith('.html')) return <Globe className="w-4 h-4 text-orange-400" />;
    if (file.path.endsWith('.css')) return <FileText className="w-4 h-4 text-cyan-400" />;
    if (file.path.endsWith('.js')) return <FileCode2 className="w-4 h-4 text-amber-400" />;
    if (file.path.endsWith('.md')) return <FileText className="w-4 h-4 text-blue-400" />;
    if (file.path.includes('Procfile') || file.path.includes('runtime')) return <Terminal className="w-4 h-4 text-purple-400" />;
    if (file.path.includes('.env') || file.path.includes('requirements')) return <Settings className="w-4 h-4 text-slate-400" />;
    return <FileText className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Bento Project Selector Bar */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 shadow-sm hover:border-slate-700/80 transition">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Tabs in Bento style */}
          <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveProject('proj1')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeProject === 'proj1'
                  ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Project 1: python-api-backend</span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono">
                API
              </span>
            </button>

            <button
              onClick={() => setActiveProject('proj2')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeProject === 'proj2'
                  ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Project 2: product-api-client</span>
              <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded font-mono">
                Client
              </span>
            </button>
          </div>

          {/* Project Details & Action */}
          <div className="flex items-center space-x-3">
            <div className="text-right hidden lg:block font-mono">
              <span className="text-xs text-slate-500">GitHub Repo: </span>
              <span className="text-xs text-slate-300 font-semibold">{currentRepoName}</span>
            </div>

            <button
              onClick={handleDownloadProject}
              disabled={downloading}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono px-3.5 py-2 rounded-xl border border-slate-700 transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>{downloading ? 'Zipping...' : `Download ${currentProjectName}.zip`}</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Code Explorer Window Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Sidebar: File Tree Bento Card */}
        <div className="lg:col-span-4 bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:border-slate-700/80 transition">
          
          {/* Header & Search */}
          <div className="p-4 border-b border-slate-800 bg-slate-950/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Folder className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                  {currentProjectName}/
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
                {currentFiles.length} files
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
          </div>

          {/* Files List */}
          <div className="p-2 space-y-1 max-h-[580px] overflow-y-auto">
            {filteredFiles.map((file) => {
              const isSelected = selectedFile.path === file.path;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left flex items-center justify-between p-2.5 rounded-xl text-xs font-mono transition ${
                    isSelected
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {getFileIcon(file)}
                    <span className="truncate">{file.path}</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-600'}`} />
                </button>
              );
            })}

            {filteredFiles.length === 0 && (
              <div className="p-6 text-center text-slate-500 text-xs font-mono">
                No matching files found.
              </div>
            )}
          </div>

          {/* Directory Summary footer */}
          <div className="p-3 bg-slate-950/80 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between font-mono uppercase tracking-wider">
            <span>Python 3.11 + Flask</span>
            <span className="text-emerald-400">Gunicorn Ready</span>
          </div>

        </div>

        {/* Right Code Display Area Bento Card */}
        <div className="lg:col-span-8 bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col hover:border-slate-700/80 transition">
          
          {/* File Header Bar with Mac Traffic Lights */}
          <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="flex gap-1.5 mr-1">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50"></div>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                {getFileIcon(selectedFile)}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-xs sm:text-sm text-white">{selectedFile.path}</span>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">
                    {selectedFile.category}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 font-mono">{selectedFile.description}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-700 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Code Viewer Box with Line Numbers */}
          <div className="relative bg-slate-950/90 text-slate-200 font-mono text-xs overflow-x-auto max-h-[620px] p-4">
            <pre className="flex">
              {/* Line numbers */}
              <div className="select-none text-slate-600 text-right pr-4 border-r border-slate-800/80 mr-4 font-mono text-[11px] leading-5">
                {selectedFile.content.split('\n').map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              {/* Code content */}
              <code className="text-slate-200 leading-5 whitespace-pre font-mono text-[12px]">
                {selectedFile.content}
              </code>
            </pre>
          </div>

          {/* File Status Footer */}
          <div className="p-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>{selectedFile.content.split('\n').length} lines</span>
            <span>UTF-8 &bull; {selectedFile.path.split('.').pop()?.toUpperCase() || 'FILE'}</span>
          </div>

        </div>

      </div>

    </div>
  );
};
