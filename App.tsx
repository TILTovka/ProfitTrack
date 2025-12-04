
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Users, 
  History as HistoryIcon, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Trash2,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Pencil,
  Save,
  X,
  ArrowLeft,
  FileText,
  MessageCircle,
  BookOpen,
  LifeBuoy,
  LogOut,
  Lock,
  Key,
  Copy,
  Check,
  ShieldAlert,
  User as UserIcon,
  Power,
  RefreshCw,
  Download,
  AlertCircle,
  Settings,
  Moon,
  Sun,
  FolderOpen,
  Upload,
  HardDrive,
  StickyNote,
  UserPlus,
  MapPin,
  Briefcase,
  Heart,
  Target,
  Dog,
  Video,
  Sparkles,
  Zap
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { Model, Shift, ViewState, User, AppSettings, Client, GeneratedItem } from './types';

// --- Electron Integration Helper ---
const ipcRenderer = (window as any).require ? (window as any).require('electron').ipcRenderer : null;

// --- Utility Functions ---

const generateId = () => Math.random().toString(36).substr(2, 9);
const generateMasterKey = () => {
    return `${Math.random().toString(36).substr(2, 5).toUpperCase()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 4 
  }).format(value) + ' ₽';
};

// --- Storage Helpers ---

const USERS_KEY = 'profitTrack_auth_users';

const getUsers = (): User[] => {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    } catch {
        return [];
    }
};

const saveUsers = (users: User[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// --- Components ---

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors ${className}`}>
    {children}
  </div>
);

const Button: React.FC<{ 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'black' | 'success'; 
  children: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
}> = ({ onClick, variant = 'primary', children, className = '', type = 'button', disabled = false }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed app-no-drag";
  const variants = {
    primary: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm hover:shadow dark:bg-emerald-600 dark:hover:bg-emerald-500",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-700",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-transparent dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30",
    ghost: "text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700",
    black: "bg-slate-800 text-white hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600",
    success: "bg-green-600 text-white hover:bg-green-700"
  };
  
  return (
    <button 
      type={type}
      onClick={onClick} 
      className={`${baseStyle} ${variants[variant]} ${className}`}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input 
        {...props}
        className={`w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder-slate-500 ${props.className}`}
    />
);

// --- AUTH VIEW ---

const AuthScreen: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
    const [mode, setMode] = useState<'login' | 'register' | 'recovery'>('login');
    const [formData, setFormData] = useState({ username: '', password: '', masterKey: '' });
    const [error, setError] = useState('');
    const [newMasterKey, setNewMasterKey] = useState<string | null>(null);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const users = getUsers();
        const user = users.find(u => u.username.toLowerCase() === formData.username.toLowerCase() && u.password === formData.password);
        
        if (user) {
            onLogin(user);
        } else {
            setError('Неверный логин или пароль');
        }
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (formData.username.length < 3) return setError('Логин должен быть длиннее 3 символов');
        if (formData.password.length < 4) return setError('Пароль слишком короткий');

        const users = getUsers();
        if (users.find(u => u.username.toLowerCase() === formData.username.toLowerCase())) {
            return setError('Такой пользователь уже существует');
        }

        const masterKey = generateMasterKey();
        const newUser: User = {
            id: generateId(),
            username: formData.username,
            password: formData.password,
            masterKey,
            settings: {
                theme: 'light',
                autoSaveInterval: 5,
                backupPath: null
            }
        };

        saveUsers([...users, newUser]);
        setNewMasterKey(masterKey);
    };

    const handleRecovery = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const users = getUsers();
        const userIndex = users.findIndex(u => u.username.toLowerCase() === formData.username.toLowerCase());
        
        if (userIndex === -1) return setError('Пользователь не найден');
        
        const user = users[userIndex];
        if (user.masterKey !== formData.masterKey.trim().toUpperCase()) {
            return setError('Неверный Мастер-ключ');
        }

        const updatedUser = { ...user, password: formData.password };
        users[userIndex] = updatedUser;
        saveUsers(users);
        
        alert('Пароль успешно восстановлен! Теперь вы можете войти.');
        setMode('login');
        setFormData({ username: '', password: '', masterKey: '' });
    };

    if (newMasterKey) {
        return (
            <div className="h-screen w-screen bg-slate-50 flex items-center justify-center p-4 overflow-y-auto">
                <Card className="w-full max-w-md p-8 animate-in zoom-in duration-300">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-4">
                            <Key size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">Сохраните Мастер-ключ</h2>
                        <p className="text-slate-500 mt-2 text-sm">
                            Этот ключ — <b>единственный способ</b> восстановить доступ к аккаунту, если вы забудете пароль.
                        </p>
                    </div>

                    <div className="bg-slate-100 border-2 border-slate-200 border-dashed rounded-xl p-4 mb-6 relative group">
                        <p className="font-mono text-xl font-bold text-center text-slate-700 tracking-wider selectable-text">
                            {newMasterKey}
                        </p>
                        <button 
                            onClick={() => {
                                navigator.clipboard.writeText(newMasterKey);
                                alert('Скопировано!');
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-emerald-600 transition-colors app-no-drag"
                        >
                            <Copy size={20} />
                        </button>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex gap-3">
                        <ShieldAlert className="text-yellow-600 shrink-0" size={24} />
                        <p className="text-xs text-yellow-800 leading-relaxed">
                            Запишите этот ключ в надежном месте. Мы не сможем восстановить его для вас, так как он хранится только на вашем устройстве.
                        </p>
                    </div>

                    <Button 
                        className="w-full" 
                        onClick={() => {
                            const user = getUsers().find(u => u.username === formData.username);
                            if (user) onLogin(user);
                        }}
                    >
                        Я сохранил ключ, войти
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen bg-slate-50 flex items-center justify-center p-4 overflow-y-auto">
            <Card className="w-full max-w-md p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-8 app-drag-region">
                    <div className="flex justify-center mb-4">
                        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                            <TrendingUp size={28} />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">ProfitTrack Pro</h1>
                    <p className="text-slate-500 mt-1">
                        {mode === 'login' && 'Вход в систему'}
                        {mode === 'register' && 'Регистрация аккаунта'}
                        {mode === 'recovery' && 'Восстановление доступа'}
                    </p>
                </div>

                <form onSubmit={mode === 'login' ? handleLogin : mode === 'register' ? handleRegister : handleRecovery} className="space-y-4">
                    {error && (
                        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Логин</label>
                        <Input 
                            required
                            type="text" 
                            placeholder="Ваш никнейм"
                            value={formData.username}
                            onChange={e => setFormData({...formData, username: e.target.value})}
                        />
                    </div>

                    {mode === 'recovery' && (
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Мастер-ключ</label>
                            <Input 
                                required
                                type="text" 
                                placeholder="XXXXX-XXXXX-XXXXX"
                                className="font-mono uppercase placeholder:normal-case"
                                value={formData.masterKey}
                                onChange={e => setFormData({...formData, masterKey: e.target.value})}
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">
                            {mode === 'recovery' ? 'Новый пароль' : 'Пароль'}
                        </label>
                        <Input 
                            required
                            type="password" 
                            placeholder="********"
                            value={formData.password}
                            onChange={e => setFormData({...formData, password: e.target.value})}
                        />
                    </div>

                    <Button type="submit" className="w-full mt-6" variant="primary">
                        {mode === 'login' && 'Войти'}
                        {mode === 'register' && 'Создать аккаунт'}
                        {mode === 'recovery' && 'Сменить пароль'}
                    </Button>
                </form>

                <div className="mt-6 pt-6 border-t border-slate-100 text-center space-y-2">
                    {mode === 'login' && (
                        <>
                            <p className="text-sm text-slate-600">
                                Нет аккаунта? <button onClick={() => {setMode('register'); setError('')}} className="text-emerald-600 font-bold hover:underline">Регистрация</button>
                            </p>
                            <button onClick={() => {setMode('recovery'); setError('')}} className="text-xs text-slate-400 hover:text-slate-600">
                                Забыли пароль?
                            </button>
                        </>
                    )}
                    {(mode === 'register' || mode === 'recovery') && (
                        <p className="text-sm text-slate-600">
                            Уже есть аккаунт? <button onClick={() => {setMode('login'); setError('')}} className="text-emerald-600 font-bold hover:underline">Войти</button>
                        </p>
                    )}
                </div>
            </Card>
        </div>
    );
};

// --- AUTHENTICATED APP ---

const AuthenticatedApp: React.FC<{ user: User, onLogout: () => void }> = ({ user, onLogout }) => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // Settings State
  const [settings, setSettings] = useState<AppSettings>(user.settings || {
    theme: 'light',
    autoSaveInterval: 5,
    backupPath: null
  });

  const MODELS_KEY = `profitTrack_models_${user.id}`;
  const SHIFTS_KEY = `profitTrack_shifts_${user.id}`;
  const CLIENTS_KEY = `profitTrack_clients_${user.id}`;
  const GENERATOR_KEY = `profitTrack_gen_history_${user.id}`;

  const [models, setModels] = useState<Model[]>(() => {
    try {
      const saved = localStorage.getItem(MODELS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  
  const [shifts, setShifts] = useState<Shift[]>(() => {
    try {
      const saved = localStorage.getItem(SHIFTS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const saved = localStorage.getItem(CLIENTS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [genHistory, setGenHistory] = useState<GeneratedItem[]>(() => {
    try {
      const saved = localStorage.getItem(GENERATOR_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // Apply Theme
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist Settings to User Object
  useEffect(() => {
    const allUsers = getUsers();
    const idx = allUsers.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      allUsers[idx].settings = settings;
      saveUsers(allUsers);
    }
  }, [settings, user.id]);

  // Update State
  const [appVersion, setAppVersion] = useState<string>('1.0.0');
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'checking' | 'available' | 'downloaded' | 'error'>('idle');
  const [updateMsg, setUpdateMsg] = useState('');

  // Auto-Backup Logic
  useEffect(() => {
    if (!ipcRenderer || !settings.backupPath || settings.autoSaveInterval <= 0) return;

    const intervalId = setInterval(() => {
        const timestamp = new Date().toISOString().replace(/:/g, '-');
        const filename = `backup_${user.username}_${timestamp}.json`;
        const data = {
            version: appVersion,
            timestamp: Date.now(),
            user: { username: user.username },
            models,
            shifts,
            clients,
            genHistory
        };

        ipcRenderer.send('save-backup-file', {
            path: settings.backupPath,
            data,
            filename
        });
    }, settings.autoSaveInterval * 60 * 1000);

    return () => clearInterval(intervalId);
  }, [settings.backupPath, settings.autoSaveInterval, models, shifts, clients, genHistory, user.username, appVersion]);

  useEffect(() => {
    if (ipcRenderer) {
      ipcRenderer.send('app_version');
      ipcRenderer.on('app_version', (event: any, arg: any) => {
        setAppVersion(arg.version);
      });
      ipcRenderer.on('update_available', () => {
        setUpdateStatus('available');
        setUpdateMsg('Обновление найдено! Загрузка...');
      });
      ipcRenderer.on('update_downloaded', () => {
        setUpdateStatus('downloaded');
        setUpdateMsg('Обновление готово к установке.');
      });
      ipcRenderer.on('update_error', (event: any, err: any) => {
        setUpdateStatus('error');
        setUpdateMsg('Ошибка: ' + err);
      });
      // Backup feedback
      ipcRenderer.on('backup-success', (event: any, path: string) => {
          // Silent success or optional notification
          console.log('Backup saved to ' + path);
      });
      ipcRenderer.on('backup-error', (event: any, err: string) => {
          console.error('Backup failed: ' + err);
      });
    }
  }, []);

  const checkForUpdates = () => {
    if (ipcRenderer) {
        setUpdateStatus('checking');
        setUpdateMsg('Поиск обновлений...');
        ipcRenderer.send('check_for_update');
    } else {
        alert('Обновления работают только в установленном приложении');
    }
  };

  const restartAndInstall = () => {
    if (ipcRenderer) {
        ipcRenderer.send('restart_app');
    }
  };

  useEffect(() => { localStorage.setItem(MODELS_KEY, JSON.stringify(models)); }, [models, MODELS_KEY]);
  useEffect(() => { localStorage.setItem(SHIFTS_KEY, JSON.stringify(shifts)); }, [shifts, SHIFTS_KEY]);
  useEffect(() => { localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients)); }, [clients, CLIENTS_KEY]);
  useEffect(() => { localStorage.setItem(GENERATOR_KEY, JSON.stringify(genHistory)); }, [genHistory, GENERATOR_KEY]);

  const addModel = (modelData: Omit<Model, 'id'>) => {
    const newModel: Model = { ...modelData, id: generateId() };
    setModels([...models, newModel]);
  };

  const updateModel = (updatedModel: Model) => {
    setModels(models.map(m => m.id === updatedModel.id ? updatedModel : m));
  };

  const deleteModel = (id: string) => {
    if (confirm('Вы уверены? История смен для этой модели сохранится, но вы не сможете добавить новые смены.')) {
      setModels(models.filter(m => m.id !== id));
    }
  };

  const addShift = (shiftData: Omit<Shift, 'id' | 'createdAt' | 'modelName'>) => {
    const model = models.find(m => m.id === shiftData.modelId);
    const newShift: Shift = {
      ...shiftData,
      id: generateId(),
      modelName: model ? model.name : 'Unknown',
      createdAt: Date.now()
    };
    setShifts([newShift, ...shifts]);
    setCurrentView('dashboard');
  };

  const deleteShift = (id: string) => {
    if(confirm('Удалить эту запись?')) {
      setShifts(shifts.filter(s => s.id !== id));
    }
  };

  const addClient = (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
        ...clientData,
        id: generateId(),
        createdAt: Date.now()
    };
    setClients([newClient, ...clients]);
  };

  const updateClient = (updatedClient: Client) => {
      setClients(clients.map(c => c.id === updatedClient.id ? updatedClient : c));
  };

  const deleteClient = (id: string) => {
      if(confirm('Удалить этого клиента из базы?')) {
          setClients(clients.filter(c => c.id !== id));
      }
  };
  
  const addGenHistory = (text: string) => {
    setGenHistory([{ id: generateId(), text, createdAt: Date.now() }, ...genHistory]);
  };

  const deleteGenHistory = (id: string) => {
    setGenHistory(genHistory.filter(h => h.id !== id));
  };

  // Import Data Logic
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (ev) => {
          try {
              const data = JSON.parse(ev.target?.result as string);
              if (data.models && Array.isArray(data.models) && data.shifts && Array.isArray(data.shifts)) {
                  if(confirm(`Найдено ${data.models.length} моделей, ${data.shifts.length} смен и ${data.clients?.length || 0} клиентов. Заменить текущие данные?`)) {
                      setModels(data.models);
                      setShifts(data.shifts);
                      if (data.clients) setClients(data.clients);
                      if (data.genHistory) setGenHistory(data.genHistory);
                      alert('Данные успешно импортированы!');
                  }
              } else {
                  alert('Неверный формат файла');
              }
          } catch (err) {
              alert('Ошибка чтения файла');
          }
      };
      reader.readAsText(file);
      e.target.value = ''; // reset input
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView shifts={shifts} models={models} onChangeView={setCurrentView} />;
      case 'log':
        return <LogShiftView models={models} onSave={addShift} onCancel={() => setCurrentView('dashboard')} />;
      case 'models':
        return (
            <ModelsView 
                models={models} 
                onAdd={addModel} 
                onDelete={deleteModel} 
                onUpdate={updateModel} 
                clients={clients}
                onAddClient={addClient}
                onUpdateClient={updateClient}
                onDeleteClient={deleteClient}
            />
        );
      case 'history':
        return <HistoryView shifts={shifts} onDelete={deleteShift} />;
      case 'generator':
        return <GeneratorView history={genHistory} onSave={addGenHistory} onDelete={deleteGenHistory} />;
      case 'support':
        return <SupportView />;
      case 'settings':
        return <SettingsView 
            settings={settings} 
            onUpdateSettings={setSettings} 
            onImport={handleImport}
            models={models}
            shifts={shifts}
            clients={clients}
            user={user}
        />;
      default:
        return <DashboardView shifts={shifts} models={models} onChangeView={setCurrentView} />;
    }
  };

  return (
    <div className="h-screen w-screen bg-slate-50 dark:bg-slate-900 font-sans text-slate-800 dark:text-slate-100 flex flex-col md:flex-row overflow-hidden transition-colors">
      {/* Mobile Header */}
      <div className="md:hidden bg-white dark:bg-slate-800 p-4 flex items-center justify-between shadow-sm border-b border-slate-200 dark:border-slate-700 flex-shrink-0 z-20 app-drag-region">
        <div className="flex items-center gap-2 text-emerald-600">
          <TrendingUp size={24} />
          <h1 className="font-bold text-lg">ProfitTrack</h1>
        </div>
        <button onClick={onLogout} className="text-slate-400 hover:text-red-500 app-no-drag">
            <LogOut size={20} />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 h-full flex-shrink-0 transition-colors">
        <div className="p-6 app-drag-region">
            <div className="flex items-center gap-2 text-emerald-600 mb-8">
                <TrendingUp size={28} />
                <h1 className="font-bold text-xl">ProfitTrack</h1>
            </div>
            
            <div className="mb-6 px-4 py-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center gap-3 border border-slate-100 dark:border-slate-700 app-no-drag transition-colors">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold">
                    {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                    <div className="text-xs text-slate-400 font-medium">Аккаунт</div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{user.username}</div>
                </div>
            </div>

            <nav className="space-y-2 app-no-drag">
                <NavButton active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<LayoutDashboard size={20} />}>Дашборд</NavButton>
                <NavButton active={currentView === 'log'} onClick={() => setCurrentView('log')} icon={<PlusCircle size={20} />}>Добавить смену</NavButton>
                <NavButton active={currentView === 'history'} onClick={() => setCurrentView('history')} icon={<HistoryIcon size={20} />}>История</NavButton>
                <NavButton active={currentView === 'models'} onClick={() => setCurrentView('models')} icon={<Users size={20} />}>Модели</NavButton>
                <NavButton active={currentView === 'generator'} onClick={() => setCurrentView('generator')} icon={<Sparkles size={20} />}>Генератор HP</NavButton>
                <NavButton active={currentView === 'support'} onClick={() => setCurrentView('support')} icon={<LifeBuoy size={20} />}>Техподдержка</NavButton>
                <NavButton active={currentView === 'settings'} onClick={() => setCurrentView('settings')} icon={<Settings size={20} />}>Настройки</NavButton>
            </nav>
        </div>
        
        <div className="mt-auto p-6 pt-0 border-t border-slate-100 dark:border-slate-700 app-no-drag flex flex-col gap-2">
            
            {/* Updates Section */}
            <div className="py-4 border-b border-slate-100 dark:border-slate-700 mb-2">
                 <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Версия {appVersion}</span>
                    {updateStatus === 'checking' && <RefreshCw size={12} className="animate-spin" />}
                 </div>
                 
                 {updateStatus === 'idle' && (
                     <button onClick={checkForUpdates} className="w-full py-1.5 px-3 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 text-xs rounded border border-slate-200 dark:border-slate-600 flex items-center justify-center gap-2 transition-colors">
                        <RefreshCw size={12} /> Проверить обновления
                     </button>
                 )}

                 {updateStatus === 'available' && (
                     <div className="text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 p-2 rounded flex items-center gap-2">
                        <Download size={12} className="animate-bounce" />
                        Скачивание...
                     </div>
                 )}

                 {updateStatus === 'downloaded' && (
                     <button onClick={restartAndInstall} className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded flex items-center justify-center gap-2 transition-colors animate-pulse">
                        <Power size={12} /> Перезапустить
                     </button>
                 )}
                 
                 {updateStatus === 'error' && (
                     <div className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded flex items-center gap-2 cursor-pointer break-words" title={updateMsg} onClick={() => setUpdateStatus('idle')}>
                        <AlertCircle size={12} className="flex-shrink-0" />
                        <span>Ошибка</span>
                     </div>
                 )}
            </div>

            <button 
                onClick={onLogout}
                className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm font-medium"
            >
                <LogOut size={18} />
                <span>Выйти из аккаунта</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto overflow-x-hidden relative scroll-smooth">
        <div className="p-4 md:p-8 pb-24 md:pb-8 max-w-7xl mx-auto w-full">
            {renderView()}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-around p-3 z-30 pb-safe app-no-drag">
        <MobileNavButton active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<LayoutDashboard size={24} />} label="Дашборд" />
        <MobileNavButton active={currentView === 'log'} onClick={() => setCurrentView('log')} icon={<PlusCircle size={24} />} label="Смена" />
        <MobileNavButton active={currentView === 'generator'} onClick={() => setCurrentView('generator')} icon={<Sparkles size={24} />} label="Генератор" />
        <MobileNavButton active={currentView === 'models'} onClick={() => setCurrentView('models')} icon={<Users size={24} />} label="Модели" />
        <MobileNavButton active={currentView === 'settings'} onClick={() => setCurrentView('settings')} icon={<Settings size={24} />} label="Настройки" />
      </div>
    </div>
  );
};

// --- MAIN ENTRY POINT ---

export default function App() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(false);
    }, []);

    if (isLoading) return null;

    if (!user) {
        return <AuthScreen onLogin={setUser} />;
    }

    return <AuthenticatedApp key={user.id} user={user} onLogout={() => setUser(null)} />;
}

// --- Sub-Components ---

const NavButton = ({ active, onClick, icon, children }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${
      active 
      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
      : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'
    }`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

const MobileNavButton = ({ active, onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-1 ${
      active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
    }`}
  >
    {icon}
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

// --- DASHBOARD VIEW ---

const DashboardView: React.FC<{ shifts: Shift[], models: Model[], onChangeView: (v: ViewState) => void }> = ({ shifts, models, onChangeView }) => {
  const totalNetIncome = useMemo(() => shifts.reduce((acc, s) => acc + s.netIncome, 0), [shifts]);
  const currentMonthShifts = useMemo(() => {
    const now = new Date();
    return shifts.filter(s => {
      const d = new Date(s.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  }, [shifts]);
  
  const monthNetIncome = useMemo(() => currentMonthShifts.reduce((acc, s) => acc + s.netIncome, 0), [currentMonthShifts]);
  
  const chartData = useMemo(() => {
    const data: any[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const daysShifts = shifts.filter(s => s.date === dateStr);
      data.push({
        date: new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(d),
        income: daysShifts.reduce((acc, s) => acc + s.netIncome, 0)
      });
    }
    return data;
  }, [shifts]);

  if (models.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-4">
          <Users size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Добро пожаловать!</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md">
          Для начала работы необходимо добавить хотя бы одну модель, чтобы вести учет смен.
        </p>
        <Button onClick={() => onChangeView('models')} className="px-8 py-3 text-lg">
          Добавить модель
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Обзор</h2>
          <p className="text-slate-500 dark:text-slate-400">Сводка ваших доходов и активности</p>
        </div>
        <Button onClick={() => onChangeView('log')} className="hidden md:flex">
          <PlusCircle size={18} /> Новая смена
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-none">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-emerald-100 font-medium mb-1">Чистый доход (Все время)</p>
              <h3 className="text-3xl font-bold">{formatCurrency(totalNetIncome)}</h3>
            </div>
            <div className="p-3 bg-white/10 rounded-xl">
              <DollarSign size={24} className="text-white" />
            </div>
          </div>
          <div className="mt-8 flex items-center gap-2 text-emerald-50 text-sm">
            <span className="bg-white/20 px-2 py-0.5 rounded text-white font-medium">{shifts.length}</span>
            <span>смен всего</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 dark:text-slate-400 font-medium mb-1">В этом месяце</p>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{formatCurrency(monthNetIncome)}</h3>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <Calendar size={24} className="text-blue-500 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-slate-400">
             <span className="font-medium text-slate-600 dark:text-slate-300">{currentMonthShifts.length}</span> смен в этом месяце
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-6">Доход за последние 7 дней</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" strokeOpacity={0.2} />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(val) => `${val / 1000}k`} />
              <Tooltip 
                cursor={{fill: 'rgba(148, 163, 184, 0.1)'}}
                contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: '#f8fafc'}}
              />
              <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      
      <div className="grid grid-cols-1 gap-6">
        <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Последние смены</h3>
            <button onClick={() => onChangeView('history')} className="text-emerald-600 dark:text-emerald-400 text-sm font-medium hover:underline flex items-center">
                Все записи <ChevronRight size={16} />
            </button>
        </div>
        <div className="space-y-3">
            {shifts.slice(0, 5).map(shift => (
                <div key={shift.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between transition-colors">
                    <div>
                        <div className="font-bold text-slate-800 dark:text-slate-100">{shift.modelName}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{new Date(shift.date).toLocaleDateString()}</div>
                    </div>
                    <div className="text-right">
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">+{formatCurrency(shift.netIncome)}</div>
                        <div className="text-xs text-slate-400">Грязными: {formatCurrency(shift.grossIncome)}</div>
                    </div>
                </div>
            ))}
            {shifts.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                    История пуста
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

// --- LOG SHIFT VIEW ---

const LogShiftView: React.FC<{ models: Model[], onSave: (s: any) => void, onCancel: () => void }> = ({ models, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    modelId: '',
    date: new Date().toISOString().split('T')[0],
    entryValue: '',
    exitValue: '',
    percentage: '',
    notes: ''
  });

  const selectedModel = useMemo(() => models.find(m => m.id === formData.modelId), [formData.modelId, models]);

  useEffect(() => {
    if (selectedModel) {
      setFormData(prev => ({ ...prev, percentage: selectedModel.defaultPercentage.toString() }));
    }
  }, [selectedModel]);

  const entry = parseFloat(formData.entryValue) || 0;
  const exit = parseFloat(formData.exitValue) || 0;
  const percent = parseFloat(formData.percentage) || 0;
  
  const grossIncome = exit - entry;
  const netIncome = grossIncome * (percent / 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.modelId) return alert('Выберите модель');
    
    onSave({
      modelId: formData.modelId,
      date: formData.date,
      entryValue: entry,
      exitValue: exit,
      percentage: percent,
      grossIncome,
      netIncome,
      notes: formData.notes
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" onClick={onCancel} className="!px-2">
            <ChevronRight className="rotate-180" size={20} />
        </Button>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Добавить смену</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Модель</label>
                    <select 
                        required
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                        value={formData.modelId}
                        onChange={e => setFormData({...formData, modelId: e.target.value})}
                    >
                        <option value="">Выберите модель...</option>
                        {models.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Дата</label>
                    <input 
                        required
                        type="date"
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                        value={formData.date}
                        onChange={e => setFormData({...formData, date: e.target.value})}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Вход</label>
                    <div className="relative">
                        <Input 
                            required
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            className="pl-4 font-mono"
                            value={formData.entryValue}
                            onChange={e => setFormData({...formData, entryValue: e.target.value})}
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Выход</label>
                    <Input 
                        required
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        className="font-mono"
                        value={formData.exitValue}
                        onChange={e => setFormData({...formData, exitValue: e.target.value})}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Процент (%)</label>
                    <Input 
                        required
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        className="font-mono"
                        value={formData.percentage}
                        onChange={e => setFormData({...formData, percentage: e.target.value})}
                    />
                </div>
            </div>

            <div className="space-y-2">
                 <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Заметки к смене (опционально)</label>
                 <textarea 
                    rows={3}
                    placeholder="Например: хорошие чаевые, проблемы с интернетом..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-white"
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                 />
            </div>

            <hr className="border-slate-100 dark:border-slate-700" />

            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
                <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Грязный доход</span>
                    <div className={`text-xl font-bold font-mono mt-1 ${grossIncome < 0 ? 'text-red-500' : 'text-slate-800 dark:text-white'}`}>
                        {grossIncome}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">({exit || 0} - {entry || 0})</div>
                </div>
                <div className="text-right">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Чистый доход</span>
                    <div className={`text-2xl font-bold font-mono mt-1 ${netIncome < 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {formatCurrency(netIncome)}
                    </div>
                     <div className="text-xs text-slate-400 mt-1">{grossIncome} × {percent}%</div>
                </div>
            </div>

            <div className="flex gap-4 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">Отмена</Button>
                <Button type="submit" className="flex-1">Сохранить расчет</Button>
            </div>
        </Card>
      </form>
    </div>
  );
};

const ModelsView: React.FC<{ 
    models: Model[], 
    onAdd: (m: Omit<Model, 'id'>) => void, 
    onDelete: (id: string) => void,
    onUpdate: (m: Model) => void,
    clients: Client[],
    onAddClient: (c: Omit<Client, 'id' | 'createdAt'>) => void,
    onUpdateClient: (c: Client) => void,
    onDeleteClient: (id: string) => void
}> = ({ models, onAdd, onDelete, onUpdate, clients, onAddClient, onUpdateClient, onDeleteClient }) => {
    const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const selectedModel = useMemo(() => models.find(m => m.id === selectedModelId), [models, selectedModelId]);
    const modelClients = useMemo(() => clients.filter(c => c.modelId === selectedModelId), [clients, selectedModelId]);

    if (selectedModel) return (
        <ModelDetailView 
            model={selectedModel} 
            onUpdate={onUpdate} 
            onBack={() => setSelectedModelId(null)}
            clients={modelClients}
            onAddClient={onAddClient}
            onUpdateClient={onUpdateClient}
            onDeleteClient={onDeleteClient}
        />
    );
    
    if (isCreating) return <ModelEditView onSave={(data) => { onAdd(data); setIsCreating(false); }} onCancel={() => setIsCreating(false)} />;

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Модели</h2>
                    <p className="text-slate-500 dark:text-slate-400">Управление профилями</p>
                </div>
                <Button onClick={() => setIsCreating(true)}><PlusCircle size={18} /> Добавить модель</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {models.map(model => (
                    <Card key={model.id} className="p-6 hover:shadow-md transition-shadow group relative flex flex-col cursor-pointer" >
                         <div onClick={() => setSelectedModelId(model.id)} className="flex-1">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-200 font-bold text-lg">
                                    {model.name.charAt(0).toUpperCase()}
                                </div>
                                <button onClick={(e) => { e.stopPropagation(); onDelete(model.id); }} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full transition-colors app-no-drag"><Trash2 size={18} /></button>
                            </div>
                            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{model.name}</h3>
                            <div className="flex items-baseline gap-1 mt-1">
                                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{model.defaultPercentage}%</span>
                            </div>
                         </div>
                         <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-700 flex justify-between items-center">
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                                {model.description && <FileText size={12} className="text-emerald-500" />}
                                {model.greeting && <MessageCircle size={12} className="text-blue-500" />}
                                {model.templates && <BookOpen size={12} className="text-purple-500" />}
                            </span>
                             <button onClick={() => setSelectedModelId(model.id)} className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline app-no-drag">Подробнее</button>
                         </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

const ModelEditView: React.FC<{ model?: Model, onSave: (data: any) => void, onCancel: () => void }> = ({ model, onSave, onCancel }) => {
    const [data, setData] = useState({
        name: model?.name || '',
        defaultPercentage: model?.defaultPercentage || '',
        description: model?.description || '',
        greeting: model?.greeting || '',
        templates: model?.templates || ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...data, defaultPercentage: Number(data.defaultPercentage) });
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center gap-2 mb-6">
                <Button variant="ghost" onClick={onCancel} className="!px-2"><ArrowLeft size={20} /></Button>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{model ? `Редактирование: ${model.name}` : 'Новая модель'}</h2>
            </div>
            <Card className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Имя</label><Input required value={data.name} onChange={e => setData({...data, name: e.target.value})} /></div>
                        <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Процент (%)</label><Input required type="number" min="0" max="100" step="0.1" value={data.defaultPercentage} onChange={e => setData({...data, defaultPercentage: e.target.value})} /></div>
                    </div>
                    <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Описание</label><textarea rows={4} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-white" value={data.description} onChange={e => setData({...data, description: e.target.value})} /></div>
                    <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Приветка</label><textarea rows={3} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-white" value={data.greeting} onChange={e => setData({...data, greeting: e.target.value})} /></div>
                    <div className="space-y-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Шаблоны</label><textarea rows={6} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg dark:bg-slate-900 dark:border-slate-700 dark:text-white" value={data.templates} onChange={e => setData({...data, templates: e.target.value})} /></div>
                    <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-700"><Button type="button" variant="secondary" onClick={onCancel} className="flex-1">Отмена</Button><Button type="submit" className="flex-1">Сохранить</Button></div>
                </form>
            </Card>
        </div>
    );
}

const ClientForm: React.FC<{ client?: Client, modelId: string, onSave: (data: any) => void, onCancel: () => void }> = ({ client, modelId, onSave, onCancel }) => {
    const [data, setData] = useState({
        username: client?.username || '',
        name: client?.name || '',
        location: client?.location || '',
        birthplace: client?.birthplace || '',
        age: client?.age || '',
        family: client?.family || '',
        interests: client?.interests || '',
        fetishes: client?.fetishes || '',
        totalSpending: client?.totalSpending || '',
        job: client?.job || '',
        jobPosition: client?.jobPosition || '',
        subscriptionDate: client?.subscriptionDate || '',
        hasReservation: client?.hasReservation || false,
        pets: client?.pets || '',
        lastPurchaseDate: client?.lastPurchaseDate || '',
        tipGoal: client?.tipGoal || '',
        tipGoalDate: client?.tipGoalDate || '',
        notes: client?.notes || ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...data, modelId, totalSpending: Number(data.totalSpending) || 0 });
    };

    return (
        <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{client ? 'Редактировать клиента' : 'Новый клиент'}</h3>
                <Button variant="ghost" onClick={onCancel} className="!px-2"><X size={20} /></Button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Юзернейм (@)</label><Input required placeholder="@username" value={data.username} onChange={e => setData({...data, username: e.target.value})} /></div>
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Имя</label><Input placeholder="Имя" value={data.name} onChange={e => setData({...data, name: e.target.value})} /></div>
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Возраст</label><Input placeholder="Сколько лет" value={data.age} onChange={e => setData({...data, age: e.target.value})} /></div>
                     
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Место нахождения</label><Input placeholder="Город/Страна" value={data.location} onChange={e => setData({...data, location: e.target.value})} /></div>
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Место рождения</label><Input placeholder="Город/Страна" value={data.birthplace} onChange={e => setData({...data, birthplace: e.target.value})} /></div>
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Семья</label><Input placeholder="Семейное положение" value={data.family} onChange={e => setData({...data, family: e.target.value})} /></div>

                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Работа</label><Input placeholder="Место работы" value={data.job} onChange={e => setData({...data, job: e.target.value})} /></div>
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Должность</label><Input placeholder="Должность" value={data.jobPosition} onChange={e => setData({...data, jobPosition: e.target.value})} /></div>
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Траты (сумма)</label><Input type="number" placeholder="0.00" value={data.totalSpending} onChange={e => setData({...data, totalSpending: e.target.value})} /></div>

                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Дата подписки</label><Input type="date" value={data.subscriptionDate} onChange={e => setData({...data, subscriptionDate: e.target.value})} /></div>
                     <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Посл. покупка</label><Input type="date" value={data.lastPurchaseDate} onChange={e => setData({...data, lastPurchaseDate: e.target.value})} /></div>
                     <div className="flex items-center gap-2 pt-6">
                        <input type="checkbox" id="res" className="w-4 h-4" checked={data.hasReservation} onChange={e => setData({...data, hasReservation: e.target.checked})} />
                        <label htmlFor="res" className="text-sm font-bold text-slate-700 dark:text-slate-300">Бронь на кастом/звонок</label>
                     </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Интересы</label><textarea className="w-full p-2 text-sm bg-slate-50 border rounded-lg dark:bg-slate-900 dark:border-slate-700" rows={2} value={data.interests} onChange={e => setData({...data, interests: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Фетиши</label><textarea className="w-full p-2 text-sm bg-slate-50 border rounded-lg dark:bg-slate-900 dark:border-slate-700" rows={2} value={data.fetishes} onChange={e => setData({...data, fetishes: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Питомцы</label><textarea className="w-full p-2 text-sm bg-slate-50 border rounded-lg dark:bg-slate-900 dark:border-slate-700" rows={2} value={data.pets} onChange={e => setData({...data, pets: e.target.value})} /></div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500">Цель чаевых (Дата)</label>
                        <div className="flex gap-2">
                            <input type="text" placeholder="Цель" className="flex-1 p-2 text-sm bg-slate-50 border rounded-lg dark:bg-slate-900 dark:border-slate-700" value={data.tipGoal} onChange={e => setData({...data, tipGoal: e.target.value})} />
                            <input type="date" className="w-32 p-2 text-sm bg-slate-50 border rounded-lg dark:bg-slate-900 dark:border-slate-700" value={data.tipGoalDate} onChange={e => setData({...data, tipGoalDate: e.target.value})} />
                        </div>
                    </div>
                </div>

                <div className="space-y-1"><label className="text-xs font-bold text-slate-500">Общие заметки</label><textarea className="w-full p-3 bg-slate-50 border rounded-lg dark:bg-slate-900 dark:border-slate-700" rows={4} value={data.notes} onChange={e => setData({...data, notes: e.target.value})} /></div>

                <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">Отмена</Button>
                    <Button type="submit" className="flex-1">Сохранить клиента</Button>
                </div>
            </form>
        </Card>
    );
};

const ModelDetailView: React.FC<{ 
    model: Model, 
    onUpdate: (m: Model) => void, 
    onBack: () => void,
    clients: Client[],
    onAddClient: (c: any) => void,
    onUpdateClient: (c: any) => void,
    onDeleteClient: (id: string) => void
}> = ({ model, onUpdate, onBack, clients, onAddClient, onUpdateClient, onDeleteClient }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [activeTab, setActiveTab] = useState<'info' | 'greeting' | 'templates' | 'clients'>('info');
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [isAddingClient, setIsAddingClient] = useState(false);

    if (isEditing) return <ModelEditView model={model} onSave={(data) => { onUpdate({ ...model, ...data }); setIsEditing(false); }} onCancel={() => setIsEditing(false)} />;
    
    // Client Edit Mode
    if (isAddingClient || editingClient) {
        return (
            <div className="max-w-4xl mx-auto animate-in fade-in duration-300">
                <ClientForm 
                    client={editingClient || undefined} 
                    modelId={model.id}
                    onSave={(data) => {
                        if (editingClient) onUpdateClient({ ...editingClient, ...data });
                        else onAddClient(data);
                        setEditingClient(null);
                        setIsAddingClient(false);
                    }}
                    onCancel={() => {
                        setEditingClient(null);
                        setIsAddingClient(false);
                    }}
                />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={onBack} className="!px-2 rounded-full h-10 w-10"><ArrowLeft size={20} /></Button>
                    <div><h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{model.name}</h2><span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded text-sm font-bold">{model.defaultPercentage}%</span></div>
                </div>
                <Button onClick={() => setIsEditing(true)} variant="secondary"><Pencil size={16} /> Редактировать</Button>
            </div>
            
            <div className="flex flex-col md:flex-row gap-6">
                <Card className="w-full md:w-64 p-2 flex flex-row md:flex-col gap-1 h-fit overflow-x-auto md:overflow-visible">
                    <button onClick={() => setActiveTab('clients')} className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'clients' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'}`}><UserPlus size={18} /> Топ Клиенты</button>
                    <button onClick={() => setActiveTab('greeting')} className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'greeting' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'}`}><MessageCircle size={18} /> Приветка</button>
                    <button onClick={() => setActiveTab('templates')} className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'templates' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'}`}><BookOpen size={18} /> Шаблоны</button>
                    <button onClick={() => setActiveTab('info')} className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === 'info' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'}`}><FileText size={18} /> Описание</button>
                </Card>
                
                <Card className="flex-1 p-8 min-h-[400px] overflow-hidden">
                    {activeTab === 'info' && <div className="animate-in fade-in duration-300"><h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2"><FileText size={20} /> Описание</h3><div className="prose prose-slate dark:prose-invert max-w-none whitespace-pre-wrap text-slate-600 dark:text-slate-300 selectable-text">{model.description || 'Нет описания'}</div></div>}
                    {activeTab === 'greeting' && <div className="animate-in fade-in duration-300"><h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2"><MessageCircle size={20} /> Приветка</h3><div className="bg-slate-50 border border-slate-100 dark:bg-slate-900 dark:border-slate-700 p-6 rounded-xl whitespace-pre-wrap text-slate-700 dark:text-slate-300 font-mono text-sm selectable-text">{model.greeting || 'Нет приветствия'}</div></div>}
                    {activeTab === 'templates' && <div className="animate-in fade-in duration-300"><h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2"><BookOpen size={20} /> Шаблоны</h3><div className="bg-slate-50 border border-slate-100 dark:bg-slate-900 dark:border-slate-700 p-6 rounded-xl whitespace-pre-wrap text-slate-700 dark:text-slate-300 text-sm selectable-text">{model.templates || 'Нет шаблонов'}</div></div>}
                    
                    {activeTab === 'clients' && (
                        <div className="animate-in fade-in duration-300">
                             <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2"><UserPlus size={20} /> Топ Клиенты</h3>
                                <Button onClick={() => setIsAddingClient(true)} className="text-sm py-1.5"><PlusCircle size={16} /> Добавить</Button>
                             </div>
                             
                             <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                {clients.map(client => (
                                    <div key={client.id} className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl p-4 hover:shadow-md transition-all relative group">
                                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => setEditingClient(client)} className="p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-blue-500 rounded border border-slate-200 dark:border-slate-600"><Pencil size={14} /></button>
                                            <button onClick={() => onDeleteClient(client.id)} className="p-1.5 bg-white dark:bg-slate-800 text-slate-400 hover:text-red-500 rounded border border-slate-200 dark:border-slate-600"><Trash2 size={14} /></button>
                                        </div>

                                        <div className="flex items-start gap-4 mb-3">
                                            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-lg">
                                                {client.username.charAt(1) || client.username.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-2">
                                                    {client.username}
                                                    {client.hasReservation && <span className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold">Бронь</span>}
                                                </div>
                                                <div className="text-sm text-slate-500">{client.name} {client.age ? `• ${client.age} лет` : ''} {client.location ? `• ${client.location}` : ''}</div>
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-sm">
                                            {client.totalSpending > 0 && <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300"><DollarSign size={14} className="text-emerald-500" /> <span className="font-bold">{client.totalSpending}</span> сумма трат</div>}
                                            {client.job && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400"><Briefcase size={14} /> {client.job} {client.jobPosition ? `(${client.jobPosition})` : ''}</div>}
                                            {client.interests && <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400"><Heart size={14} className="mt-0.5 shrink-0" /> <span className="line-clamp-2">{client.interests}</span></div>}
                                            {client.tipGoal && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400"><Target size={14} className="text-red-500" /> Цель: {client.tipGoal} {client.tipGoalDate ? `(${new Date(client.tipGoalDate).toLocaleDateString()})` : ''}</div>}
                                            {client.pets && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400"><Dog size={14} /> {client.pets}</div>}
                                        </div>
                                        
                                        {client.notes && (
                                            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 italic line-clamp-3">
                                                "{client.notes}"
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {clients.length === 0 && (
                                    <div className="col-span-full text-center py-12 text-slate-400 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                                        Список пуст. Нажмите "Добавить", чтобы создать анкету клиента.
                                    </div>
                                )}
                             </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

const HistoryView: React.FC<{ shifts: Shift[], onDelete: (id: string) => void }> = ({ shifts, onDelete }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const filteredShifts = useMemo(() => shifts.filter(s => s.modelName.toLowerCase().includes(searchTerm.toLowerCase()) || s.date.includes(searchTerm)), [shifts, searchTerm]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div><h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">История смен</h2></div>
                <div className="relative w-full md:w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Поиск..." className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg dark:bg-slate-800 dark:border-slate-700 dark:text-white" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
            </div>
            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                        <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-100 dark:border-slate-700">
                            <tr>
                                <th className="px-6 py-4">Дата</th><th className="px-6 py-4">Модель</th><th className="px-6 py-4 text-right">Вход</th><th className="px-6 py-4 text-right">Выход</th><th className="px-6 py-4 text-right">Грязные</th><th className="px-6 py-4 text-right">Процент</th><th className="px-6 py-4 text-right">Чистые</th><th className="px-6 py-4 text-center">Заметки</th><th className="px-6 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {filteredShifts.map(shift => (
                                <tr key={shift.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">{new Date(shift.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-100">{shift.modelName}</td>
                                    <td className="px-6 py-4 text-right font-mono text-slate-500 dark:text-slate-400">{shift.entryValue}</td>
                                    <td className="px-6 py-4 text-right font-mono text-slate-500 dark:text-slate-400">{shift.exitValue}</td>
                                    <td className="px-6 py-4 text-right font-mono"><span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-slate-600 dark:text-slate-300 font-bold">{shift.grossIncome}</span></td>
                                    <td className="px-6 py-4 text-right">{shift.percentage}%</td>
                                    <td className="px-6 py-4 text-right font-bold text-emerald-600 dark:text-emerald-400 font-mono">{formatCurrency(shift.netIncome)}</td>
                                    <td className="px-6 py-4 text-center">
                                        {shift.notes && (
                                            <div className="group relative inline-block">
                                                <StickyNote size={18} className="text-yellow-500 cursor-help" />
                                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-slate-800 text-white text-xs p-2 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                                    {shift.notes}
                                                </div>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right"><button onClick={() => onDelete(shift.id)} className="text-slate-300 hover:text-red-500 transition-colors app-no-drag"><Trash2 size={16} /></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

// --- GENERATOR VIEW ---

const GeneratorView: React.FC<{ history: GeneratedItem[], onSave: (text: string) => void, onDelete: (id: string) => void }> = ({ history, onSave, onDelete }) => {
    const [currentText, setCurrentText] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const templates = [
        "Привет (Имя), я сегодня посетила бассейн, хочешь расскажу тебе об этом?",
        "(Имя), я тут нашла свою старую детскую фотографию и не могу перестать смеяться, хочешь покажу?",
        "Слушай, (Имя), если бы у тебя был один день, чтобы делать всё что угодно и это осталось безнаказанным, что бы ты сделал?",
        "Привет (Имя), я только что приготовила самое вкусное блюдо в своей жизни, угадаешь какое?",
        "(Имя), мне сегодня приснился очень странный сон с твоим участием... рискнешь узнать подробности?",
        "Привет (Имя), я выбираю фильм на вечер и запуталась, какой твой любимый жанр?",
        "(Имя), я сегодня чувствую себя особенно игривой, как думаешь, с чем это связано?",
        "Привет (Имя), я увидела сегодня кое-что, что напомнило мне о тебе, хочешь знать что это было?",
        "(Имя), какой самый безумный поступок ты совершал ради девушки?",
        "Привет (Имя), я сегодня решила сменить имидж, как думаешь, какой цвет мне подойдет?",
        "(Имя), ты веришь в знаки судьбы или думаешь, что наша встреча - это просто совпадение?",
        "Привет (Имя), я тут подумала... а какое твое идеальное свидание?",
        "(Имя), если бы мы сейчас оказались на необитаемом острове, какую одну вещь ты бы взял с собой?",
        "Привет (Имя), у меня есть секрет, который я еще никому не рассказывала... ты умеешь хранить тайны?",
        "(Имя), как ты думаешь, что важнее: страсть или доверие?",
        "Привет (Имя), я сегодня гуляла по парку и увидела такую милую собаку, а ты любишь животных?",
        "(Имя), я вот думаю, какой твой самый большой страх, расскажешь?",
        "Привет (Имя), я сегодня купила новое платье, хочешь оценить?",
        "(Имя), а ты сова или жаворонок? Я вот никак не могу проснуться...",
        "Привет (Имя), если бы ты мог обладать любой суперспособностью, что бы ты выбрал?"
    ];

    const handleGenerate = () => {
        setIsGenerating(true);
        // Simulate a slight delay for "AI" feel
        setTimeout(() => {
            const random = templates[Math.floor(Math.random() * templates.length)];
            setCurrentText(random);
            onSave(random);
            setIsGenerating(false);
        }, 600);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        // Optional: show toast
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Sparkles className="text-purple-500" /> Генератор High Potential
                </h2>
                <p className="text-slate-500 dark:text-slate-400">Создавайте вовлекающие сообщения для начала диалога</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Generator Section */}
                <div className="space-y-4">
                    <Card className="p-8 h-64 flex flex-col items-center justify-center text-center relative border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                        {currentText ? (
                            <div className="animate-in zoom-in duration-300 w-full h-full flex flex-col justify-between">
                                <div className="flex-1 flex items-center justify-center">
                                    <p className="text-lg font-medium text-slate-800 dark:text-slate-100 leading-relaxed italic">
                                        "{currentText}"
                                    </p>
                                </div>
                                <button 
                                    onClick={() => copyToClipboard(currentText)}
                                    className="absolute top-4 right-4 p-2 text-slate-400 hover:text-emerald-500 transition-colors"
                                    title="Копировать"
                                >
                                    <Copy size={20} />
                                </button>
                            </div>
                        ) : (
                            <div className="text-slate-400 flex flex-col items-center">
                                <Zap size={48} className="mb-4 opacity-50" />
                                <p>Нажмите кнопку, чтобы сгенерировать хук</p>
                            </div>
                        )}
                    </Card>
                    
                    <Button 
                        onClick={handleGenerate} 
                        disabled={isGenerating}
                        className="w-full py-4 text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg shadow-purple-500/20"
                    >
                        {isGenerating ? <RefreshCw className="animate-spin" /> : <Sparkles />}
                        {isGenerating ? 'Генерация...' : 'Сгенерировать High Potential'}
                    </Button>
                </div>

                {/* History Section */}
                <Card className="flex flex-col h-[500px]">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-800 rounded-t-xl">
                        <h3 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                            <HistoryIcon size={18} /> История генераций
                        </h3>
                        <span className="text-xs text-slate-400">{history.length} записей</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {history.map(item => (
                            <div key={item.id} className="p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-all group relative">
                                <p className="text-sm text-slate-700 dark:text-slate-300 pr-8">{item.text}</p>
                                <div className="mt-2 flex items-center justify-between">
                                    <span className="text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleString()}</span>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => copyToClipboard(item.text)} className="text-slate-400 hover:text-emerald-500"><Copy size={14} /></button>
                                        <button onClick={() => onDelete(item.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {history.length === 0 && (
                            <div className="text-center py-12 text-slate-400 text-sm">
                                История пуста
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};

// --- SETTINGS VIEW ---

const SettingsView: React.FC<{ 
    settings: AppSettings, 
    onUpdateSettings: (s: AppSettings) => void,
    onImport: (e: React.ChangeEvent<HTMLInputElement>) => void,
    models: Model[],
    shifts: Shift[],
    clients: Client[],
    user: User
}> = ({ settings, onUpdateSettings, onImport, models, shifts, clients, user }) => {
    
    const selectBackupFolder = async () => {
        if (!ipcRenderer) return alert('Доступно только в приложении');
        const path = await ipcRenderer.invoke('select-backup-path');
        if (path) {
            onUpdateSettings({ ...settings, backupPath: path });
        }
    };

    const handleExport = () => {
        const data = {
            timestamp: Date.now(),
            user: { username: user.username },
            models,
            shifts,
            clients
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup_${user.username}_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
             <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Настройки</h2>
                <p className="text-slate-500 dark:text-slate-400">Персонализация и управление данными</p>
            </div>

            <Card className="p-6 space-y-6">
                <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${settings.theme === 'dark' ? 'bg-slate-700 text-yellow-400' : 'bg-orange-100 text-orange-500'}`}>
                            {settings.theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-slate-100">Тема оформления</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Переключение между светлой и темной темой</p>
                        </div>
                    </div>
                    <div className="bg-slate-100 dark:bg-slate-900 p-1 rounded-lg flex gap-1">
                        <button onClick={() => onUpdateSettings({ ...settings, theme: 'light' })} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${settings.theme === 'light' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}>Светлая</button>
                        <button onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${settings.theme === 'dark' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}>Темная</button>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <HardDrive size={20} className="text-emerald-600 dark:text-emerald-400" />
                        <h3 className="font-bold text-slate-800 dark:text-slate-100">Резервное копирование</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                            <label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Папка автосохранения</label>
                            <div className="flex gap-2 mb-2">
                                <input readOnly type="text" value={settings.backupPath || 'Не выбрано'} className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-3 py-2 text-xs text-slate-600 dark:text-slate-300 truncate" />
                                <button onClick={selectBackupFolder} className="bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 p-2 rounded"><FolderOpen size={16} /></button>
                            </div>
                            <p className="text-[10px] text-slate-400">Выберите папку на компьютере для автоматического сохранения базы данных.</p>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                            <label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Интервал (минуты)</label>
                            <select 
                                value={settings.autoSaveInterval} 
                                onChange={e => onUpdateSettings({ ...settings, autoSaveInterval: Number(e.target.value) })}
                                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
                            >
                                <option value={0}>Выключено</option>
                                <option value={1}>Каждую минуту</option>
                                <option value={5}>Каждые 5 минут</option>
                                <option value={15}>Каждые 15 минут</option>
                                <option value={60}>Каждый час</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Экспорт и Импорт</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={handleExport} className="flex flex-col items-center justify-center p-6 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors group">
                            <Download size={24} className="text-emerald-600 dark:text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">Скачать базу</span>
                            <span className="text-xs text-emerald-600/60 dark:text-emerald-400/60 mt-1">JSON Файл</span>
                        </button>

                        <label className="flex flex-col items-center justify-center p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors cursor-pointer group">
                            <Upload size={24} className="text-blue-600 dark:text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-blue-700 dark:text-blue-400">Загрузить базу</span>
                            <span className="text-xs text-blue-600/60 dark:text-blue-400/60 mt-1">JSON Файл</span>
                            <input type="file" accept=".json" onChange={onImport} className="hidden" />
                        </label>
                    </div>
                </div>
            </Card>
        </div>
    );
};

const SupportView: React.FC = () => {
    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Техподдержка</h2>
            <Card className="p-12 text-center space-y-8">
                <div className="w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center text-blue-500 dark:text-blue-400 mx-auto"><LifeBuoy size={48} /></div>
                <div className="space-y-2"><h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Есть вопросы или предложения?</h3><p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">Мы всегда рады обратной связи!</p></div>
                <div className="pt-4"><div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 inline-block w-full max-w-sm"><div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Написать в Telegram</div><a href="https://t.me/xxddwwpp" target="_blank" rel="noopener noreferrer" className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors flex items-center justify-center gap-2 group app-no-drag">@xxddwwpp<ArrowUpRight size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></a><div className="mt-4 text-xs text-slate-400">Все пожелания, баги и доработки</div></div></div>
            </Card>
        </div>
    );
};
