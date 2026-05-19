import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminLayout from './components/AdminLayout';
import PublicHome from './pages/PublicHome';
import LoginPage from './pages/LoginPage';
import BookingPage from './pages/BookingPage';
import Dashboard from './pages/admin/Dashboard';
import Clients from './pages/admin/Clients';
import Animals from './pages/admin/Animals';
import Attendances from './pages/admin/Attendances';
import Appointments from './pages/admin/Appointments';
import Services from './pages/admin/Services';
import Sales from './pages/admin/Sales';
import Products from './pages/admin/Products';
import Users from './pages/admin/Users';

type Page = 'home' | 'login' | 'booking' | 'dashboard' | 'clientes' | 'animais' | 'atendimentos' | 'agendamentos' | 'servicos' | 'vendas' | 'produtos' | 'usuarios';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [page, setPage] = useState<Page>('home');
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);

  if (isAuthenticated) {
    const adminPage = page === 'home' || page === 'login' || page === 'booking' ? 'dashboard' : page;
    const content: Record<string, React.ReactNode> = {
      dashboard: <Dashboard />,
      clientes: <Clients />,
      animais: <Animals />,
      atendimentos: <Attendances />,
      agendamentos: <Appointments />,
      servicos: <Services />,
      vendas: <Sales />,
      produtos: <Products />,
      usuarios: <Users />,
    };

    return (
      <AdminLayout currentPage={adminPage} onNavigate={(p) => setPage(p as Page)}>
        {content[adminPage] ?? <Dashboard />}
      </AdminLayout>
    );
  }

  if (page === 'login') {
    return <LoginPage onBack={() => setPage('home')} />;
  }

  if (page === 'booking') {
    return <BookingPage onBack={() => setPage('home')} preselectedService={preselectedService} />;
  }

  return (
    <PublicHome
      onLogin={() => setPage('login')}
      onBookService={(serviceId) => {
        setPreselectedService(serviceId);
        setPage('booking');
      }}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
