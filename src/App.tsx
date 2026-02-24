import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import UserManagement from './pages/admin/UserManagement';
import Timekeeping from './pages/user/Timekeeping';
import ChangePassword from './pages/auth/ChangePassword';

const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole?: 'admin' | 'user' }) => {
  const { user, profile } = useAuth();
  
  if (!user || !profile) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRole && profile.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  const { user, profile } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
        </Route>
        
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route 
            path="/" 
            element={
              profile?.role === 'admin' 
                ? <Navigate to="/admin/users" replace /> 
                : <Navigate to="/timekeeping" replace />
            } 
          />
          <Route 
            path="/admin/users" 
            element={<ProtectedRoute allowedRole="admin"><UserManagement /></ProtectedRoute>} 
          />
          <Route 
            path="/timekeeping" 
            element={<ProtectedRoute allowedRole="user"><Timekeeping /></ProtectedRoute>} 
          />
          <Route path="/change-password" element={<ChangePassword />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
