import React, { useState, useEffect } from 'react';
import { 
  Server, 
  Globe, 
  Play, 
  Plus, 
  Pencil, 
  Trash2, 
  Eye, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  User, 
  LogOut, 
  Activity, 
  Layers, 
  Box, 
  Tags, 
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Clock,
  Sparkles,
  X
} from 'lucide-react';
import { ProductItem, UserAccount, ApiLog } from '../types';

export const LiveSimulator: React.FC = () => {
  const [simulatorMode, setSimulatorMode] = useState<'client' | 'api'>('client');

  // -------------------------------------------------------------
  // Simulated REST API Database (Project 1 Backend State)
  // -------------------------------------------------------------
  const [products, setProducts] = useState<ProductItem[]>([
    {
      id: 1,
      name: 'MacBook Pro 16-inch M3',
      description: 'High performance workstation laptop for engineers and designers.',
      category: 'Electronics',
      price: 2499.00,
      stock: 12,
      created_at: '2026-08-21 02:00:00'
    },
    {
      id: 2,
      name: 'Keychron Q1 Mechanical Keyboard',
      description: 'Custom mechanical keyboard with hot-swappable tactile switches.',
      category: 'Electronics',
      price: 199.50,
      stock: 25,
      created_at: '2026-08-21 02:05:00'
    },
    {
      id: 3,
      name: 'Logitech MX Master 3S Mouse',
      description: 'Ergonomic wireless mouse with ultra-quiet magnetic scroll wheel.',
      category: 'Accessories',
      price: 99.99,
      stock: 40,
      created_at: '2026-08-21 02:08:00'
    },
    {
      id: 4,
      name: 'Dell UltraSharp 27 4K Monitor',
      description: 'Color-accurate IPS display with USB-C 90W power delivery.',
      category: 'Electronics',
      price: 580.00,
      stock: 8,
      created_at: '2026-08-21 02:10:00'
    },
    {
      id: 5,
      name: 'Bose QuietComfort Ultra Headphones',
      description: 'Noise-cancelling wireless Bluetooth headphones with spatial audio.',
      category: 'Audio',
      price: 379.00,
      stock: 15,
      created_at: '2026-08-21 02:12:00'
    },
    {
      id: 6,
      name: 'Herman Miller Ergonomic Desk Chair',
      description: 'Posture-support mesh executive chair for long work sessions.',
      category: 'Furniture',
      price: 1250.00,
      stock: 3,
      created_at: '2026-08-21 02:14:00'
    }
  ]);

  const [apiLogs, setApiLogs] = useState<ApiLog[]>([
    {
      id: 'log-1',
      timestamp: '02:00:10',
      method: 'GET',
      endpoint: '/api/health',
      status: 200,
      durationMs: 38,
      responseBody: { status: 'success', message: 'API is running smoothly', database: 'connected' }
    }
  ]);

  const [simulatedLatency, setSimulatedLatency] = useState<number>(120);

  // -------------------------------------------------------------
  // Simulated Client Authentication (Project 2 Client State)
  // -------------------------------------------------------------
  const [users, setUsers] = useState<UserAccount[]>([
    {
      id: 1,
      username: 'admin',
      email: 'admin@producthub.dev',
      password_hash: 'pbkdf2:sha256:600000$...hashed',
      created_at: '2026-08-20 10:00:00'
    }
  ]);

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(users[0]);
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  
  // Client auth form state
  const [loginIdentifier, setLoginIdentifier] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // Client UI navigation
  const [clientPage, setClientPage] = useState<'dashboard' | 'products' | 'profile'>('dashboard');
  const [clientSearch, setClientSearch] = useState('');
  const [clientCategory, setClientCategory] = useState('');
  const [clientNotification, setClientNotification] = useState<{ msg: string; type: 'success' | 'danger' | 'warning' } | null>(null);

  // Modals state
  const [activeModal, setActiveModal] = useState<'create' | 'edit' | 'view' | 'delete' | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  
  // Form fields for modal
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    description: ''
  });

  // -------------------------------------------------------------
  // API Playground State (When inspecting REST API mode)
  // -------------------------------------------------------------
  const [apiMethod, setApiMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [apiEndpoint, setApiEndpoint] = useState('/api/products');
  const [apiRequestBody, setApiRequestBody] = useState(`{\n  "name": "Wireless Mechanical Numpad",\n  "category": "Accessories",\n  "price": 49.99,\n  "stock": 30,\n  "description": "2.4GHz and Bluetooth dual-mode keypad"\n}`);
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [apiStatus, setApiStatus] = useState<number | null>(200);
  const [apiLoading, setApiLoading] = useState(false);

  const logApiCall = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', endpoint: string, status: number, reqBody?: any, resBody?: any) => {
    const newLog: ApiLog = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      method,
      endpoint,
      status,
      durationMs: simulatedLatency + Math.floor(Math.random() * 40),
      requestBody: reqBody,
      responseBody: resBody
    };
    setApiLogs(prev => [newLog, ...prev.slice(0, 19)]);
  };

  // -------------------------------------------------------------
  // CRUD Handlers for Simulated Project 1 REST API
  // -------------------------------------------------------------
  const executeApiCall = async (method: 'GET' | 'POST' | 'PUT' | 'DELETE', endpoint: string, body?: any) => {
    setApiLoading(true);
    await new Promise(r => setTimeout(r, simulatedLatency));

    let status = 200;
    let resData: any = {};

    // 1. Health check
    if (endpoint === '/api/health') {
      status = 200;
      resData = {
        status: 'success',
        message: 'API is running smoothly',
        timestamp: new Date().toISOString(),
        database: 'connected (SQLite)'
      };
    }
    // 2. GET /api/products
    else if (method === 'GET' && endpoint.startsWith('/api/products')) {
      const url = new URL('http://dummy.com' + endpoint);
      const categoryParam = url.searchParams.get('category');
      const searchParam = url.searchParams.get('search');

      let filtered = [...products];
      if (categoryParam) {
        filtered = filtered.filter(p => p.category.toLowerCase().includes(categoryParam.toLowerCase()));
      }
      if (searchParam) {
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(searchParam.toLowerCase()) || 
          p.description.toLowerCase().includes(searchParam.toLowerCase())
        );
      }

      status = 200;
      resData = {
        success: true,
        message: `Successfully retrieved ${filtered.length} products`,
        count: filtered.length,
        data: filtered
      };
    }
    // 3. POST /api/products
    else if (method === 'POST' && endpoint === '/api/products') {
      if (!body || !body.name || !body.category || body.price === undefined || body.stock === undefined) {
        status = 400;
        resData = {
          success: false,
          message: 'Missing required fields: name, category, price, stock are mandatory',
          data: null
        };
      } else {
        const newProd: ProductItem = {
          id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
          name: body.name,
          category: body.category,
          price: parseFloat(body.price),
          stock: parseInt(body.stock, 10),
          description: body.description || '',
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };
        setProducts(prev => [...prev, newProd]);
        status = 201;
        resData = {
          success: true,
          message: 'Product created successfully',
          data: newProd
        };
      }
    }
    // 4. PUT /api/products/:id
    else if (method === 'PUT' && endpoint.startsWith('/api/products/')) {
      const id = parseInt(endpoint.split('/').pop() || '0', 10);
      const existingIndex = products.findIndex(p => p.id === id);

      if (existingIndex === -1) {
        status = 404;
        resData = {
          success: false,
          message: `Product with ID ${id} not found`,
          data: null
        };
      } else {
        const updated = {
          ...products[existingIndex],
          ...body,
          price: body.price !== undefined ? parseFloat(body.price) : products[existingIndex].price,
          stock: body.stock !== undefined ? parseInt(body.stock, 10) : products[existingIndex].stock
        };
        const nextProducts = [...products];
        nextProducts[existingIndex] = updated;
        setProducts(nextProducts);
        status = 200;
        resData = {
          success: true,
          message: `Product ${id} updated successfully`,
          data: updated
        };
      }
    }
    // 5. DELETE /api/products/:id
    else if (method === 'DELETE' && endpoint.startsWith('/api/products/')) {
      const id = parseInt(endpoint.split('/').pop() || '0', 10);
      const target = products.find(p => p.id === id);

      if (!target) {
        status = 404;
        resData = {
          success: false,
          message: `Product with ID ${id} not found`,
          data: null
        };
      } else {
        setProducts(prev => prev.filter(p => p.id !== id));
        status = 200;
        resData = {
          success: true,
          message: `Product '${target.name}' (ID: ${id}) was deleted successfully`,
          data: { id, name: target.name }
        };
      }
    } else {
      status = 404;
      resData = {
        success: false,
        message: 'Endpoint not found',
        data: null
      };
    }

    logApiCall(method, endpoint, status, body, resData);
    setApiLoading(false);
    return { status, data: resData };
  };

  // Execute playground query
  const handlePlaygroundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let body = undefined;
    if (apiMethod === 'POST' || apiMethod === 'PUT') {
      try {
        body = JSON.parse(apiRequestBody);
      } catch (err) {
        setApiStatus(400);
        setApiResponse({ success: false, message: 'Invalid JSON formatted body' });
        return;
      }
    }
    const res = await executeApiCall(apiMethod, apiEndpoint, body);
    setApiStatus(res.status);
    setApiResponse(res.data);
  };

  // -------------------------------------------------------------
  // Client Authentication Handlers
  // -------------------------------------------------------------
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const user = users.find(u => 
      u.username.toLowerCase() === loginIdentifier.toLowerCase() || 
      u.email.toLowerCase() === loginIdentifier.toLowerCase()
    );

    if (user) {
      setCurrentUser(user);
      setClientPage('dashboard');
      setClientNotification({ msg: `Welcome back, ${user.username}!`, type: 'success' });
    } else {
      setAuthError('Invalid credentials. (Try username: "admin" or register a new account)');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!regUsername || !regEmail || !regPassword) {
      setAuthError('All fields are required.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    if (users.some(u => u.username.toLowerCase() === regUsername.toLowerCase())) {
      setAuthError('Username already exists.');
      return;
    }

    const newUser: UserAccount = {
      id: users.length + 1,
      username: regUsername,
      email: regEmail,
      password_hash: 'pbkdf2:sha256:hashed...',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    setUsers(prev => [...prev, newUser]);
    setAuthSuccess('Registration successful! Please log in.');
    setAuthView('login');
    setLoginIdentifier(regUsername);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setClientPage('dashboard');
    setAuthView('login');
  };

  // -------------------------------------------------------------
  // Client Modal Submissions (calling executeApiCall)
  // -------------------------------------------------------------
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await executeApiCall('POST', '/api/products', {
      name: formData.name,
      category: formData.category,
      price: formData.price,
      stock: formData.stock,
      description: formData.description
    });

    if (res.status === 201) {
      setActiveModal(null);
      setFormData({ name: '', category: '', price: '', stock: '', description: '' });
      setClientNotification({ msg: `Product "${res.data.data.name}" created successfully!`, type: 'success' });
    } else {
      setClientNotification({ msg: res.data.message, type: 'danger' });
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const res = await executeApiCall('PUT', `/api/products/${selectedProduct.id}`, {
      name: formData.name,
      category: formData.category,
      price: formData.price,
      stock: formData.stock,
      description: formData.description
    });

    if (res.status === 200) {
      setActiveModal(null);
      setClientNotification({ msg: `Product #${selectedProduct.id} updated!`, type: 'success' });
    } else {
      setClientNotification({ msg: res.data.message, type: 'danger' });
    }
  };

  const handleDeleteSubmit = async () => {
    if (!selectedProduct) return;
    const res = await executeApiCall('DELETE', `/api/products/${selectedProduct.id}`);
    if (res.status === 200) {
      setActiveModal(null);
      setClientNotification({ msg: `Product #${selectedProduct.id} deleted.`, type: 'warning' });
    }
  };

  // Compute Client Stats
  const categoriesList = Array.from(new Set(products.map(p => p.category))).sort();
  const lowStockCount = products.filter(p => p.stock < 10).length;

  const filteredClientProducts = products.filter(p => {
    const matchCat = !clientCategory || p.category === clientCategory;
    const matchSearch = !clientSearch || 
      p.name.toLowerCase().includes(clientSearch.toLowerCase()) || 
      p.description.toLowerCase().includes(clientSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Bento Top Controller Bar */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 shadow-sm hover:border-slate-700/80 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Simulator mode toggle */}
        <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 font-mono text-xs">
          <button
            onClick={() => setSimulatorMode('client')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg font-medium transition-all ${
              simulatorMode === 'client'
                ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Interactive Web Client (Project 2 UI)</span>
          </button>

          <button
            onClick={() => setSimulatorMode('api')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg font-medium transition-all ${
              simulatorMode === 'api'
                ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>REST API Playground (Project 1)</span>
          </button>
        </div>

        {/* Live Network & Latency Info */}
        <div className="flex items-center space-x-3 text-xs font-mono text-slate-400">
          <div className="flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-300">Live Mock Engine</span>
            <span className="text-slate-600">&bull;</span>
            <span className="text-emerald-400 font-semibold">200 OK</span>
          </div>

          <div className="hidden sm:flex items-center space-x-2">
            <span className="text-slate-500 uppercase text-[10px] tracking-wider font-semibold">Latency:</span>
            <select 
              value={simulatedLatency} 
              onChange={e => setSimulatedLatency(Number(e.target.value))}
              className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1 text-xs font-mono focus:outline-none focus:border-cyan-500"
            >
              <option value={50}>50ms (Fast Local)</option>
              <option value={150}>150ms (Render Standard)</option>
              <option value={600}>600ms (Render Cold-start)</option>
            </select>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* MODE 1: CLIENT APPLICATION SIMULATION (PROJECT 2) */}
      {/* ========================================================================= */}
      {simulatorMode === 'client' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          
          {/* Simulated Browser Bar */}
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
            </div>
            
            <div className="bg-slate-900 border border-slate-800 px-4 py-1 rounded-lg text-xs font-mono text-slate-300 flex items-center space-x-2 w-full max-w-md mx-4">
              <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="text-slate-400">https://product-api-client.onrender.com</span>
              <span className="text-blue-400 font-semibold">{currentUser ? `/${clientPage}` : (authView === 'login' ? '/login' : '/register')}</span>
            </div>

            <div className="text-xs text-slate-400 font-mono hidden sm:block">
              {currentUser ? `User: ${currentUser.username}` : 'Guest Session'}
            </div>
          </div>

          {/* Flash Notification */}
          {clientNotification && (
            <div className={`px-4 py-2.5 text-xs font-medium flex items-center justify-between ${
              clientNotification.type === 'success' ? 'bg-emerald-950 text-emerald-300 border-b border-emerald-800' :
              clientNotification.type === 'warning' ? 'bg-amber-950 text-amber-300 border-b border-amber-800' :
              'bg-rose-950 text-rose-300 border-b border-rose-800'
            }`}>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{clientNotification.msg}</span>
              </div>
              <button onClick={() => setClientNotification(null)} className="hover:opacity-70">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Simulated App Content */}
          <div className="bg-slate-950/40 p-4 sm:p-6 min-h-[580px]">
            
            {/* 1. Unauthenticated: Login & Register Forms */}
            {!currentUser ? (
              <div className="max-w-md mx-auto py-8">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                  
                  <div className="text-center mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto mb-3">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      {authView === 'login' ? 'Sign in to ProductHub' : 'Create ProductHub Account'}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {authView === 'login' ? 'Enter your credentials to access the REST API client.' : 'Register a new user account (stored in SQLite users.db).'}
                    </p>
                  </div>

                  {authError && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{authError}</span>
                    </div>
                  )}

                  {authSuccess && (
                    <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{authSuccess}</span>
                    </div>
                  )}

                  {authView === 'login' ? (
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Username or Email</label>
                        <input
                          type="text"
                          value={loginIdentifier}
                          onChange={e => setLoginIdentifier(e.target.value)}
                          required
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                          placeholder="e.g. admin"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                        <input
                          type="password"
                          value={loginPassword}
                          onChange={e => setLoginPassword(e.target.value)}
                          required
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                          placeholder="••••••••"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2.5 rounded-xl transition shadow-md"
                      >
                        Sign In
                      </button>

                      <div className="text-center pt-2">
                        <button
                          type="button"
                          onClick={() => { setAuthView('register'); setAuthError(null); }}
                          className="text-xs text-blue-400 hover:underline"
                        >
                          Need an account? Register here
                        </button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handleRegister} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Username</label>
                        <input
                          type="text"
                          value={regUsername}
                          onChange={e => setRegUsername(e.target.value)}
                          required
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                          placeholder="e.g. john_doe"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
                        <input
                          type="email"
                          value={regEmail}
                          onChange={e => setRegEmail(e.target.value)}
                          required
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                          placeholder="john@example.com"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                        <input
                          type="password"
                          value={regPassword}
                          onChange={e => setRegPassword(e.target.value)}
                          required
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                          placeholder="••••••••"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm Password</label>
                        <input
                          type="password"
                          value={regConfirmPassword}
                          onChange={e => setRegConfirmPassword(e.target.value)}
                          required
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                          placeholder="••••••••"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-2.5 rounded-xl transition shadow-md"
                      >
                        Register Account
                      </button>

                      <div className="text-center pt-2">
                        <button
                          type="button"
                          onClick={() => { setAuthView('login'); setAuthError(null); }}
                          className="text-xs text-blue-400 hover:underline"
                        >
                          Already registered? Sign in
                        </button>
                      </div>
                    </form>
                  )}

                </div>
              </div>
            ) : (
              /* 2. Authenticated App Layout */
              <div>
                {/* Client App Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800 mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
                      PH
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">ProductHub Client</h4>
                      <p className="text-[11px] text-slate-400 font-mono">
                        Target API: <span className="text-blue-400">https://python-api-backend.onrender.com</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setClientPage('dashboard')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        clientPage === 'dashboard' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Dashboard
                    </button>
                    <button
                      onClick={() => setClientPage('products')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        clientPage === 'products' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Products ({products.length})
                    </button>
                    <button
                      onClick={() => setClientPage('profile')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        clientPage === 'profile' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Profile
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition flex items-center space-x-1"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>

                {/* --- PAGE A: DASHBOARD --- */}
                {clientPage === 'dashboard' && (
                  <div className="space-y-6">
                    {/* Stat Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase text-slate-400">Total Products</span>
                          <Box className="w-4 h-4 text-blue-400" />
                        </div>
                        <div className="text-2xl font-bold text-white mt-2">{products.length}</div>
                        <span className="text-[10px] text-emerald-400 font-mono">Synced from Project 1</span>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase text-slate-400">Categories</span>
                          <Tags className="w-4 h-4 text-indigo-400" />
                        </div>
                        <div className="text-2xl font-bold text-white mt-2">{categoriesList.length}</div>
                        <span className="text-[10px] text-slate-400 font-mono">Unique item groups</span>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase text-slate-400">Low Stock</span>
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                        </div>
                        <div className="text-2xl font-bold text-amber-400 mt-2">{lowStockCount}</div>
                        <span className="text-[10px] text-amber-400/80 font-mono">&lt; 10 units remaining</span>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase text-slate-400">API Health</span>
                          <Activity className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div className="text-2xl font-bold text-emerald-400 mt-2">Online</div>
                        <span className="text-[10px] text-slate-400 font-mono">200 OK ({simulatedLatency}ms)</span>
                      </div>
                    </div>

                    {/* Recent Products list in dashboard */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                      <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
                        <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                          Recent Items Synced via GET /api/products
                        </h5>
                        <button
                          onClick={() => setClientPage('products')}
                          className="text-xs text-blue-400 hover:underline flex items-center space-x-1"
                        >
                          <span>View All</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="divide-y divide-slate-800/60">
                        {products.slice(-4).reverse().map(p => (
                          <div key={p.id} className="p-3.5 flex items-center justify-between text-xs">
                            <div className="flex items-center space-x-3">
                              <span className="font-mono text-slate-500 font-bold">#{p.id}</span>
                              <div>
                                <span className="font-semibold text-slate-200">{p.name}</span>
                                <span className="ml-2 text-[10px] px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-mono">
                                  {p.category}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className="font-mono text-emerald-400 font-bold">${p.price.toFixed(2)}</span>
                              <span className="font-mono text-slate-400">{p.stock} in stock</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* --- PAGE B: PRODUCTS FULL CRUD --- */}
                {clientPage === 'products' && (
                  <div className="space-y-4">
                    
                    {/* Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                      
                      <div className="flex flex-wrap items-center gap-2 flex-1">
                        {/* Search input */}
                        <div className="relative flex-1 min-w-[180px]">
                          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={clientSearch}
                            onChange={e => setClientSearch(e.target.value)}
                            placeholder="Search products by name..."
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                          />
                        </div>

                        {/* Category filter */}
                        <select
                          value={clientCategory}
                          onChange={e => setClientCategory(e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500 font-mono"
                        >
                          <option value="">All Categories</option>
                          {categoriesList.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      {/* Add Product Button */}
                      <button
                        onClick={() => {
                          setFormData({ name: '', category: '', price: '', stock: '', description: '' });
                          setActiveModal('create');
                        }}
                        className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Product</span>
                      </button>
                    </div>

                    {/* Products Table */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
                            <tr>
                              <th className="py-3 px-4">ID</th>
                              <th className="py-3 px-4">Product</th>
                              <th className="py-3 px-4">Category</th>
                              <th className="py-3 px-4">Price</th>
                              <th className="py-3 px-4">Stock</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {filteredClientProducts.map(p => (
                              <tr key={p.id} className="hover:bg-slate-800/40 transition">
                                <td className="py-3 px-4 font-mono text-slate-500 font-bold">#{p.id}</td>
                                <td className="py-3 px-4">
                                  <div className="font-semibold text-slate-100">{p.name}</div>
                                  <div className="text-[11px] text-slate-400 truncate max-w-xs">{p.description}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-mono text-[10px]">
                                    {p.category}
                                  </span>
                                </td>
                                <td className="py-3 px-4 font-mono font-bold text-emerald-400">${p.price.toFixed(2)}</td>
                                <td className="py-3 px-4 font-mono">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                    p.stock < 5 ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                                    p.stock < 10 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                                    'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  }`}>
                                    {p.stock} units
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <div className="flex items-center justify-end space-x-1">
                                    <button
                                      onClick={() => {
                                        setSelectedProduct(p);
                                        setActiveModal('view');
                                      }}
                                      className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400"
                                      title="View Details"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        setSelectedProduct(p);
                                        setFormData({
                                          name: p.name,
                                          category: p.category,
                                          price: p.price.toString(),
                                          stock: p.stock.toString(),
                                          description: p.description
                                        });
                                        setActiveModal('edit');
                                      }}
                                      className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400"
                                      title="Edit"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        setSelectedProduct(p);
                                        setActiveModal('delete');
                                      }}
                                      className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400"
                                      title="Delete"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}

                            {filteredClientProducts.length === 0 && (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-slate-500 font-mono">
                                  No products matched the filter criteria.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

                {/* --- PAGE C: PROFILE --- */}
                {clientPage === 'profile' && (
                  <div className="max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center space-x-4 pb-4 border-b border-slate-800">
                      <div className="w-12 h-12 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-lg">
                        {currentUser.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-white">{currentUser.username}</h4>
                        <p className="text-xs text-slate-400">{currentUser.email}</p>
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="text-slate-500 font-mono">Account ID:</span>
                        <span className="ml-2 font-mono text-slate-200">#{currentUser.id}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-mono">Registered on:</span>
                        <span className="ml-2 font-mono text-slate-200">{currentUser.created_at}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-mono">Connected API Backend:</span>
                        <div className="mt-1 p-2 rounded bg-slate-950 border border-slate-800 font-mono text-blue-400">
                          https://python-api-backend.onrender.com (API_BASE_URL)
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: REST API PLAYGROUND (PROJECT 1) */}
      {/* ========================================================================= */}
      {simulatorMode === 'api' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left: Request Builder */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  Endpoint Request Builder
                </h4>
              </div>
              <span className="text-[11px] font-mono text-slate-400">Flask REST API (Port 5000)</span>
            </div>

            {/* Form */}
            <form onSubmit={handlePlaygroundSubmit} className="space-y-4">
              
              {/* Method + URL */}
              <div className="flex space-x-2">
                <select
                  value={apiMethod}
                  onChange={e => setApiMethod(e.target.value as any)}
                  className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border focus:outline-none ${
                    apiMethod === 'GET' ? 'bg-emerald-950 text-emerald-300 border-emerald-700' :
                    apiMethod === 'POST' ? 'bg-blue-950 text-blue-300 border-blue-700' :
                    apiMethod === 'PUT' ? 'bg-amber-950 text-amber-300 border-amber-700' :
                    'bg-rose-950 text-rose-300 border-rose-700'
                  }`}
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>

                <input
                  type="text"
                  value={apiEndpoint}
                  onChange={e => setApiEndpoint(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500"
                  placeholder="/api/products"
                />

                <button
                  type="submit"
                  disabled={apiLoading}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition flex items-center space-x-1.5 disabled:opacity-50"
                >
                  {apiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>Send</span>
                </button>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                <span className="text-slate-500 py-0.5">Presets:</span>
                <button
                  type="button"
                  onClick={() => { setApiMethod('GET'); setApiEndpoint('/api/health'); }}
                  className="px-2 py-0.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded border border-slate-800"
                >
                  GET /api/health
                </button>
                <button
                  type="button"
                  onClick={() => { setApiMethod('GET'); setApiEndpoint('/api/products'); }}
                  className="px-2 py-0.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded border border-slate-800"
                >
                  GET /api/products
                </button>
                <button
                  type="button"
                  onClick={() => { setApiMethod('GET'); setApiEndpoint('/api/products?category=Electronics'); }}
                  className="px-2 py-0.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded border border-slate-800"
                >
                  ?category=Electronics
                </button>
                <button
                  type="button"
                  onClick={() => { setApiMethod('GET'); setApiEndpoint('/api/products/1'); }}
                  className="px-2 py-0.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded border border-slate-800"
                >
                  GET /api/products/1
                </button>
                <button
                  type="button"
                  onClick={() => { setApiMethod('POST'); setApiEndpoint('/api/products'); }}
                  className="px-2 py-0.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded border border-slate-800"
                >
                  POST /api/products
                </button>
              </div>

              {/* Request Payload JSON (when POST or PUT) */}
              {(apiMethod === 'POST' || apiMethod === 'PUT') && (
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Request Body (JSON):</label>
                  <textarea
                    rows={6}
                    value={apiRequestBody}
                    onChange={e => setApiRequestBody(e.target.value)}
                    className="w-full bg-[#0d1117] border border-slate-800 rounded-xl p-3 text-xs font-mono text-emerald-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

            </form>

            {/* API Response Viewer */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-slate-400">Response Payload:</span>
                {apiStatus && (
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                    apiStatus >= 200 && apiStatus < 300 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    HTTP {apiStatus}
                  </span>
                )}
              </div>
              <div className="bg-[#0d1117] border border-slate-800 rounded-xl p-3 font-mono text-xs text-slate-200 max-h-60 overflow-y-auto">
                <pre>{JSON.stringify(apiResponse || { message: 'Execute a request above to inspect output' }, null, 2)}</pre>
              </div>
            </div>

          </div>

          {/* Right: Live Request Traffic Log */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-blue-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  Live CORS & Traffic Log
                </h4>
              </div>
              <button
                onClick={() => setApiLogs([])}
                className="text-[10px] text-slate-400 hover:text-slate-200 font-mono"
              >
                Clear
              </button>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {apiLogs.map(log => (
                <div key={log.id} className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 text-xs font-mono">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        log.method === 'GET' ? 'bg-emerald-950 text-emerald-400' :
                        log.method === 'POST' ? 'bg-blue-950 text-blue-400' :
                        log.method === 'PUT' ? 'bg-amber-950 text-amber-400' :
                        'bg-rose-950 text-rose-400'
                      }`}>
                        {log.method}
                      </span>
                      <span className="text-slate-300 font-semibold truncate max-w-[150px]">{log.endpoint}</span>
                    </div>
                    <span className="text-emerald-400">{log.status} OK</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                    <span>{log.durationMs}ms</span>
                    <span>{log.timestamp}</span>
                  </div>
                </div>
              ))}

              {apiLogs.length === 0 && (
                <div className="text-center py-10 text-slate-500 font-mono text-xs">
                  No traffic captured yet.
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL DIALOGS FOR CLIENT CRUD */}
      {/* ========================================================================= */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h4 className="text-sm font-bold text-white font-mono flex items-center space-x-2">
                {activeModal === 'create' && <span><Plus className="w-4 h-4 inline text-blue-400 mr-1" /> Add New Product (POST)</span>}
                {activeModal === 'edit' && <span><Pencil className="w-4 h-4 inline text-amber-400 mr-1" /> Edit Product #{selectedProduct?.id} (PUT)</span>}
                {activeModal === 'view' && <span><Eye className="w-4 h-4 inline text-blue-400 mr-1" /> Product Details (GET)</span>}
                {activeModal === 'delete' && <span><Trash2 className="w-4 h-4 inline text-rose-400 mr-1" /> Delete Product (DELETE)</span>}
              </h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: Create or Edit */}
            {(activeModal === 'create' || activeModal === 'edit') && (
              <form onSubmit={activeModal === 'create' ? handleCreateSubmit : handleEditSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                    placeholder="e.g. Mechanical Keyboard"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Category *</label>
                    <input
                      type="text"
                      required
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                      placeholder="e.g. Electronics"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Price ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.price}
                      onChange={e => setFormData({ ...formData, price: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                      placeholder="149.99"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Stock Units *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stock}
                    onChange={e => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                    placeholder="25"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                    placeholder="Detailed specifications..."
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-md transition"
                  >
                    {activeModal === 'create' ? 'Create Product' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}

            {/* Modal Body: View */}
            {activeModal === 'view' && selectedProduct && (
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="font-mono text-slate-500 font-bold">ID #{selectedProduct.id}</span>
                  <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded font-mono text-[10px]">
                    {selectedProduct.category}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{selectedProduct.name}</h3>
                <p className="text-slate-400">{selectedProduct.description || 'No description provided.'}</p>
                <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Price</span>
                    <span className="text-emerald-400 font-bold text-sm">${selectedProduct.price.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Stock Available</span>
                    <span className="text-slate-200 font-bold text-sm">{selectedProduct.stock} units</span>
                  </div>
                </div>
                <div className="flex justify-end pt-3">
                  <button
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {/* Modal Body: Delete */}
            {activeModal === 'delete' && selectedProduct && (
              <div className="space-y-3 text-xs text-center">
                <p className="text-slate-300">
                  Are you sure you want to permanently delete <strong className="text-white">"{selectedProduct.name}"</strong>?
                </p>
                <p className="text-[11px] text-rose-400">
                  This will trigger <code className="font-mono">DELETE /api/products/{selectedProduct.id}</code> on Project 1.
                </p>
                <div className="flex justify-center space-x-3 pt-3">
                  <button
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 rounded-xl text-slate-400 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteSubmit}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
