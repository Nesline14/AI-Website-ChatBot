import React from 'react';
import { 
  Server, 
  Globe, 
  Database, 
  GitBranch, 
  ArrowRight, 
  ShieldCheck, 
  Layers, 
  Cpu, 
  Zap, 
  Lock,
  Cloud,
  CheckCircle2,
  Boxes,
  Code2,
  Terminal,
  Activity,
  KeyRound
} from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Bento Grid Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-800 pb-5 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-slate-400 text-xs font-mono mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>TOPOLOGY &bull; TWO CONNECTED SERVICES</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Full-Stack API Ecosystem</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">Flask REST API + Authenticated Client Architecture on Render</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-mono font-medium">
            PROJECT_1: DEPLOYED
          </span>
          <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full text-xs font-mono font-medium">
            PROJECT_2: ACTIVE
          </span>
          <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-xs font-mono font-medium">
            CORS: CONFIGURED
          </span>
        </div>
      </header>

      {/* Main 12-Column Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Bento Tile 1: Project 1 REST Backend (Col span 4) */}
        <div className="md:col-span-4 bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                  <Server className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block">Service 1</span>
                  <h2 className="font-semibold text-white text-sm">Project 1: REST Backend</h2>
                </div>
              </div>
              <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">Port 5000</span>
            </div>

            <ul className="space-y-2 text-xs">
              <li className="flex justify-between p-2 bg-slate-800/40 rounded-lg border border-slate-700/50">
                <span className="text-slate-400">Framework</span>
                <span className="font-mono text-emerald-400 font-medium">Flask 3.0.3</span>
              </li>
              <li className="flex justify-between p-2 bg-slate-800/40 rounded-lg border border-slate-700/50">
                <span className="text-slate-400">Database</span>
                <span className="font-mono text-emerald-400 font-medium">SQLite / SQLAlchemy</span>
              </li>
              <li className="flex justify-between p-2 bg-slate-800/40 rounded-lg border border-slate-700/50">
                <span className="text-slate-400">CORS Policy</span>
                <span className="font-mono text-emerald-400 font-medium">Strict Allowed Origins</span>
              </li>
              <li className="flex justify-between p-2 bg-slate-800/40 rounded-lg border border-slate-700/50">
                <span className="text-slate-400">WSGI Engine</span>
                <span className="font-mono text-slate-200">Gunicorn (2W / 4T)</span>
              </li>
            </ul>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <p className="text-[10px] text-slate-500 mb-2 font-mono uppercase tracking-widest">Public REST Endpoints</p>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 bg-slate-800/80 border border-slate-700/60 rounded text-[10px] font-mono text-slate-300">GET /api/products</span>
              <span className="px-2 py-0.5 bg-slate-800/80 border border-slate-700/60 rounded text-[10px] font-mono text-slate-300">POST /api/products</span>
              <span className="px-2 py-0.5 bg-slate-800/80 border border-slate-700/60 rounded text-[10px] font-mono text-slate-300">PUT /api/products/:id</span>
              <span className="px-2 py-0.5 bg-slate-800/80 border border-slate-700/60 rounded text-[10px] font-mono text-slate-300">DELETE /api/products/:id</span>
              <span className="px-2 py-0.5 bg-slate-800/80 border border-slate-700/60 rounded text-[10px] font-mono text-emerald-400">GET /api/health</span>
            </div>
          </div>
        </div>

        {/* Bento Tile 2: Cross-Service Auth & Bridge (Col span 4) */}
        <div className="md:col-span-4 bg-indigo-950/20 border border-indigo-500/30 hover:border-indigo-500/50 transition rounded-2xl p-5 flex flex-col items-center justify-between text-center">
          <div className="flex flex-col items-center">
            <div className="my-3 relative">
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-indigo-400/60 animate-spin absolute -inset-1"></div>
              <div className="w-12 h-12 rounded-full bg-indigo-600/80 flex items-center justify-center relative z-10 shadow-lg shadow-indigo-500/20">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
            <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-semibold mt-1">Cross-Service Pipeline</span>
            <h3 className="text-white font-bold text-base mt-0.5">Asynchronous Fetch API</h3>
            <p className="text-xs text-slate-300 mt-2 max-w-[280px] leading-relaxed">
              Project 2 handles user authentication internally, then requests inventory records from Project 1 via live Render URL using browser Fetch API.
            </p>
          </div>

          <div className="w-full bg-slate-950/70 rounded-xl p-3 border border-indigo-500/20 mt-4 text-left">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
              <span>CORS Handshake:</span>
              <span className="text-emerald-400 font-semibold">Preflight 204 OK</span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Data Payload:</span>
              <span className="text-cyan-400 font-semibold">application/json</span>
            </div>
          </div>
        </div>

        {/* Bento Tile 3: Project 2 Client UI (Col span 4) */}
        <div className="md:col-span-4 bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                  <Globe className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">Service 2</span>
                  <h2 className="font-semibold text-white text-sm">Project 2: Client UI</h2>
                </div>
              </div>
              <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">Port 5001</span>
            </div>

            <div className="space-y-3">
              <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Auth Session Engine</span>
                  <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Werkzeug PBKDF2
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-500 w-[100%]"></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 bg-slate-800/40 rounded-lg border border-slate-700/50">
                  <p className="text-[10px] text-slate-500 uppercase font-mono">Templates</p>
                  <p className="text-base font-bold text-white font-mono">7 HTML Files</p>
                </div>
                <div className="p-2.5 bg-slate-800/40 rounded-lg border border-slate-700/50">
                  <p className="text-[10px] text-slate-500 uppercase font-mono">Live Sync</p>
                  <p className="text-base font-bold text-emerald-400 font-mono">Active</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <p className="text-[10px] text-slate-500 mb-2 font-mono uppercase tracking-widest">Client Capabilities</p>
            <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-300">
              <div className="flex items-center gap-1.5 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Session Login</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Live CRUD Table</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Search & Filter</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Bootstrap 5 Modals</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bento Tile 4: Code Preview Window (Col span 8) */}
        <div className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-sm">
          <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500/60"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500/60"></div>
              </div>
              <span className="text-[11px] font-mono text-slate-400 ml-2">product-api-client/static/js/products.js</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Fetch API Logic
            </span>
          </div>

          <div className="p-4 sm:p-5 font-mono text-xs overflow-x-auto text-emerald-300/90 leading-relaxed bg-slate-950/90">
            <span className="text-slate-500">// Project 2 Client Fetch Logic communicating with Project 1</span><br/>
            <span className="text-indigo-400">async</span> <span className="text-amber-300">function</span> <span className="text-cyan-400">fetchProducts</span>() &#123;<br/>
            &nbsp;&nbsp;<span className="text-indigo-400">const</span> response = <span className="text-indigo-400">await</span> <span className="text-cyan-400">fetch</span>(<span className="text-emerald-400">`$&#123;window.API_BASE_URL&#125;/api/products`</span>);<br/>
            &nbsp;&nbsp;<span className="text-indigo-400">if</span> (!response.ok) <span className="text-indigo-400">throw new</span> <span className="text-amber-300">Error</span>(<span className="text-emerald-400">`HTTP $&#123;response.status&#125;`</span>);<br/>
            &nbsp;&nbsp;<span className="text-indigo-400">const</span> result = <span className="text-indigo-400">await</span> response.<span class="text-cyan-400">json</span>();<br/>
            &nbsp;&nbsp;<br/>
            &nbsp;&nbsp;<span className="text-indigo-400">if</span> (result.success) &#123;<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;<span class="text-indigo-400">return</span> result.data; <span className="text-slate-500">// Array of product records</span><br/>
            &nbsp;&nbsp;&#125; <span className="text-indigo-400">else</span> &#123;<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;<span class="text-indigo-400">throw new</span> <span className="text-amber-300">Error</span>(result.message);<br/>
            &nbsp;&nbsp;&#125;<br/>
            &#125;
          </div>
        </div>

        {/* Bento Tile 5: Version Control & Decoupled Repos (Col span 4) */}
        <div className="md:col-span-4 bg-slate-900/50 border border-slate-800 hover:border-slate-700/80 transition rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                  <GitBranch className="w-5 h-5 text-slate-300" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-mono">Version Control</p>
                  <p className="text-sm text-white font-medium">2 Independent Repos</p>
                </div>
              </div>
              <span className="text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </span>
            </div>

            <div className="space-y-2 mt-3 text-xs font-mono">
              <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Repo 1:</span>
                <span className="text-emerald-400">github.com/.../python-api-backend</span>
              </div>
              <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Repo 2:</span>
                <span className="text-cyan-400">github.com/.../product-api-client</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-3">
            Decoupled deployment allows updating backend schemas or client templates independently with zero downtime.
          </p>
        </div>

        {/* Bento Tile 6: Security Architecture (Col span 4) */}
        <div className="md:col-span-4 bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold font-mono text-xs">
            <Lock className="w-4 h-4" />
            <span>Strict Security Architecture</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            User passwords are encrypted with salted PBKDF2. Flask session secrets are protected against tampering, and only the public API base URL is exposed to client-side scripts.
          </p>
        </div>

        {/* Bento Tile 7: CORS Strict Validation (Col span 4) */}
        <div className="md:col-span-4 bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center space-x-2 text-cyan-400 font-bold font-mono text-xs">
            <ShieldCheck className="w-4 h-4" />
            <span>CORS Origin Firewall</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Project 1 validates incoming OPTIONS preflights against <code className="text-slate-300">ALLOWED_ORIGINS</code>, blocking malicious web domains while permitting verified Render client origins.
          </p>
        </div>

        {/* Bento Tile 8: Gunicorn WSGI Production Engine (Col span 4) */}
        <div className="md:col-span-4 bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center space-x-2 text-amber-400 font-bold font-mono text-xs">
            <Cpu className="w-4 h-4" />
            <span>Gunicorn Scale</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Both applications include a <code className="text-slate-300">Procfile</code> configured with Gunicorn workers and thread pools, ready for high concurrency on Render container infrastructure.
          </p>
        </div>

      </div>

      {/* Bento Footer Metadata Ribbon */}
      <footer className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row justify-between text-[10px] text-slate-500 font-mono uppercase tracking-[0.2em] gap-2">
        <span>Secure SQLite Implementation</span>
        <span>Deployed via Render Cloud</span>
        <span>Production-Ready Architecture</span>
      </footer>

    </div>
  );
};
