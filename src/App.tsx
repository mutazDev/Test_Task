import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.tsx';
import { DataProvider } from './context/DataContext.tsx';
import Layout from './components/Layout.tsx';
import PromotionsPage from './pages/PromotionsPage.tsx';
import PromotionDetailPage from './pages/PromotionDetailPage.tsx';
import PromotionCreatePage from './pages/PromotionCreatePage.tsx';
import UsersPage from './pages/UsersPage.tsx';
import NotFoundPage from './pages/NotFoundPage.tsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<PromotionsPage />} />
              <Route path="/promotions/new" element={<PromotionCreatePage />} />
              <Route path="/promotions/:id" element={<PromotionDetailPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
