import React, { useState } from 'react';
import { 
  GitBranch, 
  Terminal, 
  Copy, 
  Check, 
  ExternalLink, 
  CheckCircle2, 
  Server, 
  Globe, 
  ShieldAlert, 
  KeyRound, 
  Cpu, 
  Layers,
  ArrowRight,
  Database,
  Sliders,
  HelpCircle,
  Sparkles,
  Zap,
  Boxes
} from 'lucide-react';

export const DeploymentGuide: React.FC = () => {
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);
  const [backendRenderUrl, setBackendRenderUrl] = useState('https://python-api-backend.onrender.com');
  const [clientRenderUrl, setClientRenderUrl] = useState('https://product-api-client.onrender.com');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const gitProj1Commands = `# 1. Navigate to Project 1 root directory
cd python-api-backend

# 2. Initialize git repository
git init

# 3. Stage all files
git add .

# 4. Commit changes
git commit -m "Initial commit - Flask REST API Backend"

# 5. Rename branch to main
git branch -M main

# 6. Link to your GitHub repository (replace with your URL)
git remote add origin https://github.com/YOUR_USERNAME/python-api-backend.git

# 7. Push code to GitHub
git push -u origin main`;

  const gitProj2Commands = `# 1. Navigate to Project 2 root directory
cd product-api-client

# 2. Initialize git repository
git init

# 3. Stage all files
git add .

# 4. Commit changes
git commit -m "Initial commit - Authenticated Flask Web Client"

# 5. Rename branch to main
git branch -M main

# 6. Link to your GitHub repository (replace with your URL)
git remote add origin https://github.com/YOUR_USERNAME/product-api-client.git

# 7. Push code to GitHub
git push -u origin main`;

  const localRunCommands = `# TERMINAL 1 (Project 1 - REST API on Port 5000):
cd python-api-backend
python3 -m venv venv
source venv/bin/activate    # On Windows: venv\\Scripts\\activate
pip install -r requirements.txt
cp .env.example .env
python app.py

# TERMINAL 2 (Project 2 - Web Client on Port 5001):
cd product-api-client
python3 -m venv venv
source venv/bin/activate    # On Windows: venv\\Scripts\\activate
pip install -r requirements.txt
cp .env.example .env
python app.py`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Bento Grid Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-800 pb-5 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-slate-400 text-xs font-mono mb-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span>STEP-BY-STEP DEPLOYMENT &bull; GITHUB & RENDER</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Cloud Deployment Hub</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Deploy two decoupled repositories onto Render Web Services with cross-origin CORS linking.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://render.com"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 bg-indigo-600/90 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-medium flex items-center space-x-1.5 shadow-sm transition"
          >
            <span>Open Render Console</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      {/* Bento URL Linker Helper Card */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <Sliders className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block">Interactive Config</span>
              <h3 className="text-sm font-bold text-white font-mono">
                Environment Variable Live Interpolator
              </h3>
            </div>
          </div>
          <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
            Realtime Sync
          </span>
        </div>
        
        <p className="text-xs text-slate-400 mb-4">
          Type your actual Render domains below to automatically customize the configuration copy blocks across this entire guide:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <label className="block text-slate-400 text-[11px] mb-1.5 uppercase tracking-wider font-semibold">
              Project 1 Live URL (Backend):
            </label>
            <input
              type="text"
              value={backendRenderUrl}
              onChange={e => setBackendRenderUrl(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-emerald-400 focus:outline-none focus:border-emerald-500 font-mono text-xs"
              placeholder="https://your-api.onrender.com"
            />
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <label className="block text-slate-400 text-[11px] mb-1.5 uppercase tracking-wider font-semibold">
              Project 2 Live URL (Frontend Client):
            </label>
            <input
              type="text"
              value={clientRenderUrl}
              onChange={e => setClientRenderUrl(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-cyan-400 focus:outline-none focus:border-cyan-500 font-mono text-xs"
              placeholder="https://your-client.onrender.com"
            />
          </div>
        </div>
      </div>

      {/* Two Column Layout: Project 1 vs Project 2 Bento Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* ========================================================================= */}
        {/* PROJECT 1 GUIDE BENTO */}
        {/* ========================================================================= */}
        <div className="bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition rounded-2xl p-6 shadow-sm space-y-6">
          
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold font-mono">
                P1
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  REST API Service
                </span>
                <h3 className="text-base font-bold text-white mt-1">Deploy python-api-backend</h3>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500">Service 1/2</span>
          </div>

          {/* Step 1.1 GitHub */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-200 font-mono uppercase flex items-center space-x-2">
                <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
                <span>Step 1: Push to GitHub Repository</span>
              </h4>
            </div>
            <p className="text-xs text-slate-400">
              Create repository <code className="text-slate-300 font-mono">python-api-backend</code> on GitHub and push code:
            </p>
            
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
              <div className="bg-slate-900/80 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50"></div>
                </div>
                <button
                  onClick={() => copyToClipboard(gitProj1Commands, 'git1')}
                  className="flex items-center space-x-1 text-[11px] font-mono text-slate-400 hover:text-white transition"
                >
                  {copiedIndex === 'git1' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 font-mono text-xs text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {gitProj1Commands}
              </pre>
            </div>
          </div>

          {/* Step 1.2 Render Config */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 font-mono uppercase flex items-center space-x-2">
              <Server className="w-3.5 h-3.5 text-emerald-400" />
              <span>Step 2: Create Render Web Service</span>
            </h4>
            
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Name:</span>
                <span className="text-white font-bold">python-api-backend</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Runtime:</span>
                <span className="text-slate-200">Python 3</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Build Command:</span>
                <span className="text-emerald-400 font-semibold">pip install -r requirements.txt</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Start Command:</span>
                <span className="text-emerald-400 font-semibold">gunicorn app:app</span>
              </div>
            </div>
          </div>

          {/* Step 1.3 Env Vars */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 font-mono uppercase flex items-center space-x-2">
              <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
              <span>Step 3: Add Environment Variables in Render</span>
            </h4>
            
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs space-y-2.5 text-slate-300">
              <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px]"># Flask Secret Key</span>
                <div className="text-cyan-400 break-all">SECRET_KEY=9f8c6e3b1a2d5f4e7c8b0a1d3e5f7a9c</div>
              </div>
              <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px]"># Cross-Origin Resource Sharing (Allows Project 2)</span>
                <div className="text-emerald-400 break-all">ALLOWED_ORIGINS=http://localhost:5001,{clientRenderUrl}</div>
              </div>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* PROJECT 2 GUIDE BENTO */}
        {/* ========================================================================= */}
        <div className="bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition rounded-2xl p-6 shadow-sm space-y-6">
          
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center font-bold font-mono">
                P2
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                  Authenticated Client
                </span>
                <h3 className="text-base font-bold text-white mt-1">Deploy product-api-client</h3>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500">Service 2/2</span>
          </div>

          {/* Step 2.1 GitHub */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-200 font-mono uppercase flex items-center space-x-2">
                <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
                <span>Step 1: Push to GitHub Repository</span>
              </h4>
            </div>
            <p className="text-xs text-slate-400">
              Create repository <code className="text-slate-300 font-mono">product-api-client</code> on GitHub and push code:
            </p>
            
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
              <div className="bg-slate-900/80 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50"></div>
                </div>
                <button
                  onClick={() => copyToClipboard(gitProj2Commands, 'git2')}
                  className="flex items-center space-x-1 text-[11px] font-mono text-slate-400 hover:text-white transition"
                >
                  {copiedIndex === 'git2' ? (
                    <>
                      <Check className="w-3 h-3 text-cyan-400" />
                      <span className="text-cyan-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 font-mono text-xs text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {gitProj2Commands}
              </pre>
            </div>
          </div>

          {/* Step 2.2 Render Config */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 font-mono uppercase flex items-center space-x-2">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>Step 2: Create Render Web Service</span>
            </h4>
            
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Name:</span>
                <span className="text-white font-bold">product-api-client</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Runtime:</span>
                <span className="text-slate-200">Python 3</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Build Command:</span>
                <span className="text-cyan-400 font-semibold">pip install -r requirements.txt</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Start Command:</span>
                <span className="text-cyan-400 font-semibold">gunicorn app:app</span>
              </div>
            </div>
          </div>

          {/* Step 2.3 Env Vars */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 font-mono uppercase flex items-center space-x-2">
              <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
              <span>Step 3: Point API_BASE_URL to Project 1</span>
            </h4>
            
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs space-y-2.5 text-slate-300">
              <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px]"># Client Web Session Secret</span>
                <div className="text-indigo-400 break-all">SECRET_KEY=e8d4a2b9c7f1e3a5b6d8c0e2f4a6b8d0</div>
              </div>
              <div className="p-2 bg-slate-900/60 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px]"># Live REST API Endpoint (Project 1)</span>
                <div className="text-cyan-400 font-bold break-all">API_BASE_URL={backendRenderUrl}</div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Local Development Commands Box */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
              <Terminal className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white font-mono">
              Running Both Projects Locally (Side-by-Side)
            </h3>
          </div>
          <button
            onClick={() => copyToClipboard(localRunCommands, 'local')}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-medium px-3 py-1.5 rounded-lg border border-slate-700 transition"
          >
            {copiedIndex === 'local' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy All</span>
          </button>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300">
          <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed">{localRunCommands}</pre>
        </div>
      </div>

      {/* Crucial Notes & Troubleshooting Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* ModuleNotFoundError / Root Directory Fix for Render */}
        <div className="bg-slate-900/50 border border-emerald-500/30 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs font-mono">
            <Boxes className="w-4 h-4" />
            <span>Fix "ModuleNotFoundError: No module named 'app'"</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Render threw this error because <code className="text-emerald-400 font-mono">app.py</code> was not found where Gunicorn started.
          </p>
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-300 space-y-1.5">
            <div className="text-cyan-400 font-semibold">Solution 1: Render Dashboard Setting</div>
            <p className="text-slate-400 text-[10px]">
              If repo has a folder, in Render Service <strong>Settings &rarr; Root Directory</strong> set:
            </p>
            <div className="bg-slate-900 px-2 py-1 rounded text-emerald-400">python-api-backend</div>
            
            <div className="text-cyan-400 font-semibold pt-1">Solution 2: Push repo root directly</div>
            <p className="text-slate-400 text-[10px]">
              Ensure <code className="text-slate-300">app.py</code> and <code className="text-slate-300">requirements.txt</code> sit at the root of the Git repo.
            </p>
          </div>
          <div className="bg-slate-950 p-2 rounded border border-slate-800 text-[10px] font-mono text-slate-400">
            <span className="text-slate-500 block">Python Runtime pinned:</span>
            <span className="text-cyan-300">runtime.txt (python-3.11.9)</span>
          </div>
        </div>

        {/* SQLite Storage Note */}
        <div className="bg-slate-900/50 border border-amber-500/30 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs font-mono">
            <Database className="w-4 h-4" />
            <span>SQLite Ephemeral Storage Notice</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Render free-tier web services run on ephemeral disks. Newly created products or registered user accounts in SQLite are stored locally inside the container filesystem and will reset back to the initial seeded state when the service restarts or redeploys.
          </p>
          <p className="text-xs text-slate-400">
            <strong>Production Upgrade:</strong> To keep permanent records across deploys, create a free Render PostgreSQL database and set <code className="text-amber-300 font-mono">DATABASE_URL=postgresql://...</code>.
          </p>
        </div>

        {/* Troubleshooting & Cold Starts */}
        <div className="bg-slate-900/50 border border-cyan-500/30 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 text-cyan-400 font-bold text-xs font-mono">
            <HelpCircle className="w-4 h-4" />
            <span>Render Cold Starts & CORS</span>
          </div>
          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4 leading-relaxed">
            <li>
              <strong>Cold-Start Delay:</strong> Free instances spin down after 15 minutes of idle time. The first request takes ~30–50 seconds to wake up.
            </li>
            <li>
              <strong>CORS Verification:</strong> Ensure Project 1's <code className="text-cyan-300 font-mono">ALLOWED_ORIGINS</code> contains Project 2's Render domain without trailing slashes.
            </li>
            <li>
              <strong>Start Command:</strong> Use <code className="text-cyan-300 font-mono">gunicorn app:app</code> or rely on the included <code className="text-slate-300 font-mono">Procfile</code>.
            </li>
            <li>
              <strong>Trailing Slashes:</strong> Do not include a trailing slash in <code className="text-cyan-300 font-mono">API_BASE_URL</code>.
            </li>
          </ul>
        </div>

      </div>

    </div>
  );
};
