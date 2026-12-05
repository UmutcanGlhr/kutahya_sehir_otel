import {
  BrowserRouter,
  Route,
  Routes,
} from "react-router-dom";

import Home from "./pages/Home";
import Rooms from "./pages/Rooms";
import RoomDetail from "./pages/RoomDetail";
import Booking from "./pages/Booking";
import Contact from "./pages/Contact";
import Kutahya from "./pages/Kutahya";

import ScrollToTop from "./components/ScrollToTop";

import {
  AdminProvider,
} from "./admin/AdminContext";

import ProtectedAdminRoute from "./admin/ProtectedAdminRoute";

import AdminLayout from "./admin/components/AdminLayout";

import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminHotelSettings from "./admin/pages/AdminHotelSettings";
import AdminRooms from "./admin/pages/AdminRooms";
import AdminServices from "./admin/pages/AdminServices";
import AdminGallery from "./admin/pages/AdminGallery";
import AdminMessages from "./admin/pages/AdminMessages";
import AdminBookings from "./admin/pages/AdminBookings";
import AdminSecurity from "./admin/pages/AdminSecurity";
import AdminHomeContent from "./admin/pages/AdminHomeContent";
import AdminReviews from "./admin/pages/AdminReviews";
import SeoManager from "./components/SeoManager";
import Kvkk from "./pages/Kvkk";
import Privacy from "./pages/Privacy";
import Cookies from "./pages/Cookies";
import ReservationTerms from "./pages/ReservationTerms";
import WhatsAppButton from "./components/WhatsAppButton";


function App() {
  return (
    <BrowserRouter>
    <SeoManager />
      <ScrollToTop />

      <AdminProvider>
        <Routes>
          {/* ====================================================== */}
          {/* PUBLIC */}
          {/* ====================================================== */}
<Route
    path="/kvkk"
    element={<Kvkk />}
/>

<Route
  path="/gizlilik"
  element={<Privacy />}
/>

<Route
  path="/cerez-politikasi"
  element={<Cookies />}
/>

<Route
  path="/rezervasyon-kosullari"
  element={<ReservationTerms />}
/>

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/odalar"
            element={<Rooms />}
          />

          <Route
            path="/odalar/:slug"
            element={<RoomDetail />}
          />

          <Route
            path="/rezervasyon"
            element={<Booking />}
          />

          <Route
            path="/iletisim"
            element={<Contact />}
          />

          <Route
            path="/kutahya"
            element={<Kutahya />}
          />

          {/* ====================================================== */}
          {/* ADMIN LOGIN */}
          {/* ====================================================== */}

          <Route
            path="/admin/giris"
            element={<AdminLogin />}
          />

          {/* ====================================================== */}
          {/* PROTECTED ADMIN */}
          {/* ====================================================== */}

          <Route
            element={
              <ProtectedAdminRoute />
            }
          >
            <Route
              path="/admin"
              element={
                <AdminLayout />
              }
            >
              <Route
                index
                element={
                  <AdminDashboard />
                }
              />

              <Route
  path="ana-sayfa"
  element={
    <AdminHomeContent />
  }
/>

<Route
  path="yorumlar"
  element={
    <AdminReviews />
  }
/>


              <Route
                path="otel-bilgileri"
                element={
                  <AdminHotelSettings />
                }
              />

              <Route
                path="odalar"
                element={
                  <AdminRooms />
                }
              />

              <Route
                path="hizmetler"
                element={
                  <AdminServices />
                }
              />

              <Route
                path="galeri"
                element={
                  <AdminGallery />
                }
              />

              <Route
                path="mesajlar"
                element={
                  <AdminMessages />
                }
              />

              <Route
                path="rezervasyonlar"
                element={
                  <AdminBookings />
                }
              />

              <Route
                path="guvenlik"
                element={
                  <AdminSecurity />
                }
                />

  
            
            </Route>
          </Route>
        </Routes>
      </AdminProvider>
      <WhatsAppButton />
    </BrowserRouter>
  );
}

export default App;