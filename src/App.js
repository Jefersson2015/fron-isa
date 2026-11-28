/**
 * @file App.js
 * @description Componente principal de la aplicación React
 * Configura las rutas de navegación usando React Router
 * @author Jefferson, ana maria sanchez, ricardo florez, isables corrales
 * @version 1.0
 */

import React, { useEffect } from 'react';

import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation
} from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Carrito from './pages/Carrito';
import DatosEnvio from './pages/DatosEnvio';
import Pago from './pages/Pago';
import AdminDashboard from './pages/AdminDashboard';
import CrearProducto from './pages/CrearProducto';
import AdminPedidos from './pages/AdminPedidos';
import Categoria from './pages/Categoria';
import ProductoDetalle from './pages/ProductoDetalle';
import Catalogo from './pages/Catalogo';
import Favoritos from './pages/Favoritos';
import RecuperarPassword from './pages/RecuperarPassword';
import RestablecerPassword from './pages/RestablecerPassword';

import { ToastProvider } from './context/ToastContext';
import { FavoritosProvider } from './context/FavoritosContext';

import Toast from './components/Toast';
import './styles/App.css';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <ToastProvider>

      <FavoritosProvider>

        <Router>

          <ScrollToTop />

          <div className="App">

            <Toast />

            <Navbar />

            <main className="app-main">

              <Routes>

                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route
                  path="/recuperar-password"
                  element={<RecuperarPassword />}
                />

                <Route
                  path="/restablecer-password"
                  element={<RestablecerPassword />}
                />

                <Route path="/carrito" element={<Carrito />} />

                <Route path="/favoritos" element={<Favoritos />} />

                <Route path="/datos-envio" element={<DatosEnvio />} />

                <Route path="/pago" element={<Pago />} />

                <Route path="/admin" element={<AdminDashboard />} />

                <Route path="/crear-producto" element={<CrearProducto />} />

                <Route path="/editar-producto/:id" element={<CrearProducto />} />

                <Route path="/producto/:id" element={<ProductoDetalle />} />

                <Route path="/catalogo" element={<Catalogo />} />

                <Route path="/admin/pedidos" element={<AdminPedidos />} />

                <Route path="/:categoria" element={<Categoria />} />

              </Routes>

            </main>

            <Footer />

          </div>

        </Router>

      </FavoritosProvider>

    </ToastProvider>
  );
}

export default App;