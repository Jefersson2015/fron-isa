import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productoService } from '../services/api';
import hombreImg from '../images/hombre/nike-p6000-hombre.jpeg';
import damaImg from '../images/dama/nike-p6000-dama.jpeg';
import infantilImg from '../images/infantil/niñe-p6000-infantil.jpeg';
import ProductoCard from '../components/ProductoCard';
import '../styles/Home.css';

const CANTIDAD_DESTACADOS = 6;

function Home() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await productoService.listarTodos();

      setProductos(
        Array.isArray(response.data) ? response.data : []
      );

    } catch (error) {
      console.error('Error al cargar productos:', error);
      setError('No pudimos cargar los productos. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">

      {/* Banner principal */}
      <section className="hero">
        <div className="hero-content">
          <h1>Nueva colección</h1>
          <p>Encuentra los mejores sneakers</p>

          <Link to="/catalogo" className="hero-btn">
            Explorar catálogo
          </Link>
        </div>
      </section>

      {/* Categorías */}
      <section className="categorias">
        <div className="container">

          <p className="section-label">Explora</p>
          <h2>Categorías</h2>

          <div className="categorias-grid">

            <Link to="/hombre" className="categoria-card">
              <img
                src={hombreImg}
                alt="Calzado hombre"
                loading="lazy"
              />
              <div className="overlay">
                <span>HOMBRE</span>
              </div>
            </Link>

            <Link to="/dama" className="categoria-card">
              <img
                src={damaImg}
                alt="Calzado dama"
                loading="lazy"
              />
              <div className="overlay">
                <span>DAMA</span>
              </div>
            </Link>

            <Link to="/infantil" className="categoria-card">
              <img
                src={infantilImg}
                alt="Calzado infantil"
                loading="lazy"
              />
              <div className="overlay">
                <span>INFANTIL</span>
              </div>
            </Link>

          </div>
        </div>
      </section>

      {/* Productos destacados */}
      <section className="productos-destacados">
        <div className="container">

          <h2>Productos destacados</h2>

          {loading ? (

            <p className="home-mensaje">
              Cargando productos...
            </p>

          ) : error ? (

            <div className="home-mensaje">
              <p>{error}</p>

              <button
                className="home-reintentar"
                onClick={cargarProductos}
              >
                Reintentar
              </button>
            </div>

          ) : productos.length > 0 ? (

            <>
              <div className="productos-grid">

                {productos
                  .slice(0, CANTIDAD_DESTACADOS)
                  .map((producto) => (
                    <ProductoCard
                      key={producto.id}
                      producto={producto}
                    />
                  ))}

              </div>

              <div className="home-ver-catalogo">
                <Link to="/catalogo">
                  Ver todos los productos
                </Link>
              </div>
            </>

          ) : (

            <p className="home-mensaje">
              No hay productos disponibles.
            </p>

          )}

        </div>
      </section>

    </div>
  );
}

export default Home;