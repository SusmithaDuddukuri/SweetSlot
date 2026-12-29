import type { ReactElement } from 'react';
import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppShell from './core/AppShell';
import { FeedbackProvider } from './core/ui/feedback';
import { AuthProvider, RequireAuth } from './store/auth';
import { CartProvider } from './store/cart';
import StoreLayout from './store/StoreLayout';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const MapPage = lazy(() => import('./pages/MapPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const ModulesPage = lazy(() => import('./pages/ModulesPage'));
const ModulePage = lazy(() => import('./pages/ModulePage'));
const RecordPage = lazy(() => import('./pages/RecordPage'));
const RecordFormPage = lazy(() => import('./pages/RecordFormPage'));
const QuotePage = lazy(() => import('./pages/QuotePage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Home = lazy(() => import('./store/pages/Home'));
const Shop = lazy(() => import('./store/pages/Shop'));
const ProductPage = lazy(() => import('./store/pages/Product'));
const CartPage = lazy(() => import('./store/pages/Cart'));
const Checkout = lazy(() => import('./store/pages/Checkout'));
const OrderDone = lazy(() => import('./store/pages/OrderDone'));
const Account = lazy(() => import('./store/pages/Account'));
const AccountOrders = lazy(() => import('./store/pages/AccountOrders'));
const AccountCustom = lazy(() => import('./store/pages/AccountCustom'));
const OrderDetail = lazy(() => import('./store/pages/OrderDetail'));
const CustomCake = lazy(() => import('./store/pages/CustomCake'));
const Track = lazy(() => import('./store/pages/Track'));
const Info = lazy(() => import('./store/pages/Info'));
const SignIn = lazy(() => import('./store/pages/SignIn'));
const SignUp = lazy(() => import('./store/pages/SignUp'));
const StoreNotFound = lazy(() => import('./store/StoreNotFound'));

const guard = (el: ReactElement) => <RequireAuth>{el}</RequireAuth>;

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <FeedbackProvider>
          <Routes>
            <Route element={<StoreLayout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="shop/:category" element={<Shop />} />
              <Route path="product/:kind/:id" element={<ProductPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="checkout" element={guard(<Checkout />)} />
              <Route path="order-success/:id" element={guard(<OrderDone />)} />
              <Route path="account" element={guard(<Account />)} />
              <Route path="account/orders" element={guard(<AccountOrders />)} />
              <Route path="account/custom" element={guard(<AccountCustom />)} />
              <Route path="account/orders/:id" element={guard(<OrderDetail />)} />
              <Route path="custom-cake" element={<CustomCake />} />
              <Route path="track" element={<Track />} />
              <Route path="info/:page" element={<Info />} />
              <Route path="signin" element={<SignIn />} />
              <Route path="signup" element={<SignUp />} />
              <Route path="*" element={<StoreNotFound />} />
            </Route>
            <Route path="admin/login" element={<StoreLayout />}>
              <Route index element={<SignIn admin />} />
            </Route>
            <Route
              element={
                <RequireAuth role="admin">
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route path="admin" element={<Dashboard />} />
              <Route path="map" element={<MapPage />} />
              <Route path="search" element={<SearchPage />} />
              <Route path="modules" element={<ModulesPage />} />
              <Route path="m/:moduleId" element={<ModulePage />} />
              <Route path="m/:moduleId/new" element={<RecordFormPage mode="create" />} />
              <Route path="m/:moduleId/:recordId" element={<RecordPage />} />
              <Route path="m/:moduleId/:recordId/edit" element={<RecordFormPage mode="edit" />} />
              <Route path="tools/quote" element={<QuotePage />} />
              <Route path="tools/calendar" element={<CalendarPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="admin/*" element={<NotFound />} />
            </Route>
          </Routes>
        </FeedbackProvider>
      </CartProvider>
    </AuthProvider>
  );
}
