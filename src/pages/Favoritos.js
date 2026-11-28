import React from 'react';
import { Link } from 'react-router-dom';
import ProductoCard from '../components/ProductoCard';
import { useFavoritos } from '../context/FavoritosContext';
import '../styles/Favoritos.css';

function Favoritos() {
  const {
    favoritos,
    usuario,
    cargando,
    error
  } = useFavoritos();

  return (
    <section className="favoritos-page">

      <div className="favoritos-container">

        <div className="favoritos-header">
          <h1>Mis favoritos</h1>

          <p>
            Guarda los productos que más te gustan
            y encuéntralos fácilmente.
          </p>
        </div>

        {!usuario?.token ? (

          <div className="favoritos-vacio">

            <span className="favoritos-icono">♡</span>

            <h2>Inicia sesión</h2>

            <p>
              Ingresa a tu cuenta para guardar y
              consultar tus productos favoritos.
            </p>

            <Link
              to="/login"
              className="favoritos-btn"
            >
              Iniciar sesión
            </Link>

          </div>

        ) : cargando ? (

          <p className="favoritos-mensaje">
            Cargando favoritos...
          </p>

        ) : error ? (

          <div className="favoritos-vacio">
            <h2>No pudimos cargar tus favoritos</h2>

            <p>{error}</p>

            <button
              type="button"
              className="favoritos-btn"
              onClick={() => window.location.reload()}
            >
              Intentar nuevamente
            </button>
          </div>

        ) : favoritos.length === 0 ? (

          <div className="favoritos-vacio">

            <span className="favoritos-icono">♡</span>

            <h2>Aún no tienes favoritos</h2>

            <p>
              Explora nuestro catálogo y guarda
              los productos que más te gusten.
            </p>

            <Link
              to="/catalogo"
              className="favoritos-btn"
            >
              Explorar catálogo
            </Link>

          </div>

        ) : (

          <>

            <p className="favoritos-contador">
              {favoritos.length}{' '}
              {favoritos.length === 1
                ? 'producto guardado'
                : 'productos guardados'}
            </p>

            <div className="favoritos-grid">

              {favoritos.map((producto) => (
                <ProductoCard
                  key={producto.id}
                  producto={producto}
                />
              ))}

            </div>

          </>

        )}

      </div>

    </section>
  );
}

export default Favoritos;