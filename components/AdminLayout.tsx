import { ReactNode, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, PawPrint, Stethoscope, CalendarDays,
  Scissors, ShoppingCart, Package, UserCog, LogOut, Menu, X, ChevronRight
} from 'lucide-react';

interface NavItem {
  label: string;
  page: string;
  icon: ReactNode;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', page: 'dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'Clientes', page: 'clientes', icon: <Users size={18} /> },
  { label: 'Animais', page: 'animais', icon: <PawPrint size={18} /> },
  { label: 'Atendimentos', page: 'atendimentos', icon: <Stethoscope size={18} /> },
  { label: 'Agendamentos', page: 'agendamentos', icon: <CalendarDays size={18} /> },
  { label: 'Serviços', page: 'servicos', icon: <Scissors size={18} /> },
  { label: 'Vendas', page: 'vendas', icon: <ShoppingCart size={18} /> },
  { label: 'Produtos', page: 'produtos', icon: <Package size={18} /> },
  { label: 'Usuários', page: 'usuarios', icon: <UserCog size={18} />, adminOnly: true },
];

interface Props {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function AdminLayout({ children, currentPage, onNavigate }: Props) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleItems = navItems.filter(item => !item.adminOnly || user?.role === 'admin');

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 bg-white border-r border-gray-100 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <PawPrint size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-800 text-sm leading-tight">PetShop</p>
            <p className="text-xs text-gray-400">Sistema de Gestão</p>
          </div>
          <button className="ml-auto lg:hidden text-gray-400" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Menu</p>
          {visibleItems.map(item => (
            <button
              key={item.page}
              onClick={() => { onNavigate(item.page); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 mb-0.5 ${
                currentPage === item.page
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span className={currentPage === item.page ? 'text-emerald-600' : 'text-gray-400'}>
                {item.icon}
              </span>
              {item.label}
              {currentPage === item.page && (
                <ChevronRight size={14} className="ml-auto text-emerald-500" />
              )}
            </button>
          ))}
        </nav>

        {/* User info */}
        <div className="px-4 py-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center">
              <span className="text-emerald-700 font-semibold text-sm">
                {user?.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role === 'admin' ? 'Administrador' : 'Funcionário'}</p>
            </div>
            <button
              onClick={logout}
              title="Sair"
              className="text-gray-400 hover:text-red-500 transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center px-6 flex-shrink-0">
          <button
            className="lg:hidden text-gray-500 mr-4"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>
          <h1 className="text-base font-semibold text-gray-800">
            {navItems.find(i => i.page === currentPage)?.label || 'Painel'}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:block text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
              {new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
