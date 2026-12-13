import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { Layout } from './components/Layout'
import { MenuPage } from './pages/MenuPage'
import { CartPage } from './pages/CartPage'
import { OrderTrackingPage } from './pages/OrderTrackingPage'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { AdminLayout } from './components/admin/AdminLayout'

// Lazy load admin pages for code splitting (named exports)
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })))
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage').then(m => ({ default: m.AdminOrdersPage })))
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage').then(m => ({ default: m.AdminProductsPage })))
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage').then(m => ({ default: m.AdminCategoriesPage })))
const AdminStorePage = lazy(() => import('./pages/admin/AdminStorePage').then(m => ({ default: m.AdminStorePage })))
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage').then(m => ({ default: m.AdminAnalyticsPage })))
const AdminAIInsightsPage = lazy(() => import('./pages/admin/AdminAIInsightsPage').then(m => ({ default: m.AdminAIInsightsPage })))

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('belorango:admin:token')
  return token ? <>{children}</> : <Navigate to="/admin/login" replace />
}

function AdminSkeleton() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-brand-orange border-t-transparent rounded-full" />
        <p className="text-text/60">Carregando painel...</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/:slug" element={<Layout />}>
        <Route index element={<MenuPage />} />
        <Route path="carrinho" element={<CartPage />} />
        <Route path="pedido/:token" element={<OrderTrackingPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route element={<ProtectedAdminRoute><AdminLayout /></ProtectedAdminRoute>}>
        <Route path="/admin" element={<Navigate to="/admin/pedidos" replace />} />
        <Route path="/admin/pedidos" element={<Suspense fallback={<AdminSkeleton />}><AdminOrdersPage /></Suspense>} />
        <Route path="/admin/dashboard" element={<Suspense fallback={<AdminSkeleton />}><AdminDashboardPage /></Suspense>} />
        <Route path="/admin/produtos" element={<Suspense fallback={<AdminSkeleton />}><AdminProductsPage /></Suspense>} />
        <Route path="/admin/categorias" element={<Suspense fallback={<AdminSkeleton />}><AdminCategoriesPage /></Suspense>} />
        <Route path="/admin/loja" element={<Suspense fallback={<AdminSkeleton />}><AdminStorePage /></Suspense>} />
        <Route path="/admin/analytics" element={<Suspense fallback={<AdminSkeleton />}><AdminAnalyticsPage /></Suspense>} />
        <Route path="/admin/ia" element={<Suspense fallback={<AdminSkeleton />}><AdminAIInsightsPage /></Suspense>} />
      </Route>

      <Route path="*" element={<Navigate to="/belorango" replace />} />
    </Routes>
  )
}