import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './layout/Layout'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ProductsPage } from './pages/ProductsPage'
import { ProductDetailsPage } from './pages/ProductDetailsPage'
import { MyOrdersPage } from './pages/MyOrdersPage'
import { SellerProductsPage } from './pages/SellerProductsPage'
import { SellerOrdersPage } from './pages/SellerOrdersPage'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { AdminOrdersPage } from './pages/AdminOrdersPage'
import { StaffOrderDetailPage } from './pages/StaffOrderDetailPage'
import { RequireAuth } from './routing/RequireAuth'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/products" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailsPage />} />

        <Route
          path="/me/orders"
          element={
            <RequireAuth roles={['buyer']}>
              <MyOrdersPage />
            </RequireAuth>
          }
        />

        <Route
          path="/seller/products"
          element={
            <RequireAuth roles={['seller']}>
              <SellerProductsPage />
            </RequireAuth>
          }
        />

        <Route
          path="/seller/orders/:orderId"
          element={
            <RequireAuth roles={['seller']}>
              <StaffOrderDetailPage />
            </RequireAuth>
          }
        />
        <Route
          path="/seller/orders"
          element={
            <RequireAuth roles={['seller']}>
              <SellerOrdersPage />
            </RequireAuth>
          }
        />

        <Route
          path="/admin/orders/:orderId"
          element={
            <RequireAuth roles={['admin']}>
              <StaffOrderDetailPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <RequireAuth roles={['admin']}>
              <AdminOrdersPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireAuth roles={['admin']}>
              <AdminDashboardPage />
            </RequireAuth>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/products" replace />} />
    </Routes>
  )
}

