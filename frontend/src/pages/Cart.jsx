import '../styles/cart.css'
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ENDPOINTS } from "../services/enpoints";

export default function Cart() {
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [productos, setProductos] = useState(() => {
    const carritoGuardado = localStorage.getItem("carrito");
    return carritoGuardado ? JSON.parse(carritoGuardado) : []; // Si carrito tiene datos los usamos, si no, array vacio
  });

  const [pagando, setPagando] = useState(false);
  const [errorPago, setErrorPago] = useState("");

  // Guardar los cambios del carrito
  useEffect(() => {
    localStorage.setItem("carrito", JSON.stringify(productos));
  }, [productos]);

  const obtenerClaveProducto = (producto, index) =>
    `${producto.id ?? producto._id ?? "prod"}-${producto.talla ?? index}`

  // Aumentar o reducir cantidad
  const cambiarCantidad = (claveObjetivo, cambio) => {
    setErrorPago("");
    setProductos((actuales) =>
      actuales.map((producto, index) => {
        const claveActual = obtenerClaveProducto(producto, index);
        if (claveActual === claveObjetivo) {
          return {
            ...producto,
            cantidad: Math.max(1, Number(producto.cantidad || 1) + cambio),
          };
        }
        return producto;
      })
    );
  };

  // Eliminar producto
  const eliminarProducto = (claveObjetivo) => {
    setErrorPago("");
    setProductos((actuales) =>
      actuales.filter(
        (producto, index) =>
          obtenerClaveProducto(producto, index) !== claveObjetivo
      )
    );
  };

  // Calcular total
  const total = productos.reduce(
    (suma, producto) =>
      suma + Number(producto.precio) * (producto.cantidad || 1),
    0
  );

  //Pagar carrito
  const handlePagar = async () => {
    setErrorPago("");

    const authToken = token || localStorage.getItem("token");
    if (!authToken && !user) {
      navigate("/login");
      return;
    }

    if (productos.length === 0) {
      setErrorPago("Tu carrito está vacío.");
      return;
    }

    const productosFormateados = productos.map((item) => ({
      producto: Number(item._id ?? item.id),
      talla: Number(item.talla),
      cantidad: Number(item.cantidad || 1),
    }));

    const hayDatosInvalidos = productosFormateados.some(
      (p) =>
        !Number.isFinite(p.producto) ||
        p.producto <= 0 ||
        !Number.isFinite(p.talla) ||
        p.talla <= 0 ||
        !Number.isFinite(p.cantidad) ||
        p.cantidad <= 0
    );

    if (hayDatosInvalidos) {
      setErrorPago(
        "Hay algún producto en el carrito con ID, talla o cantidad no válidos."
      );
      return;
    }

    setPagando(true);
    try {
      const res = await fetch(ENDPOINTS.pedidos.create, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          productos: productosFormateados,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error || data.mensaje || "No se pudo completar el pedido."
        );
      }

      localStorage.removeItem("carrito");
      setProductos([]);
      navigate("/pedidos");
    } catch (err) {
      setErrorPago(err.message);
    } finally {
      setPagando(false);
    }
  };

  return (
    <div className="carrito-container">
      <h1>Mi carrito</h1>
      <p>Revisa tus productos antes de finalizar tu compra.</p>

      {productos.length === 0 ? (
        <div className="carrito-vacio">
          <h2>Tu carrito está vacío</h2>
          <p>¡Todavía no has añadido ningún zapato!</p>
          <button type="button" onClick={() => navigate("/Products")}>
            Descubrir productos
          </button>
        </div>
      ) : (
        <>
          <div className="carrito-lista">
            {productos.map((producto, index) => {
              const clave = obtenerClaveProducto(producto, index);

              return (
                <div className="carrito-producto" key={clave}>
                  {producto.imagen && (
                    <img
                      src={producto.imagen}
                      alt={producto.nombre}
                      className="carrito-imagen"
                    />
                  )}

                  <div className="carrito-info">
                    <h3>{producto.nombre}</h3>

                    <p>Talla: {producto.talla}</p>

                    <strong>
                      {Number(producto.precio || 0).toFixed(2)} €
                    </strong>

                    <div className="carrito-cantidad">
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(clave, -1)}
                        disabled={pagando}
                      >
                        −
                      </button>

                      <span>{producto.cantidad || 1}</span>

                      <button
                        type="button"
                        onClick={() => cambiarCantidad(clave, 1)}
                        disabled={pagando}
                      >
                        +
                      </button>

                      <button
                        type="button"
                        className="eliminar"
                        onClick={() => eliminarProducto(clave)}
                        disabled={pagando}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="carrito-resumen">
            <h2>Resumen del pedido</h2>

            <div className="carrito-total">
              <span>Total:</span>
              <strong>{total.toFixed(2)} €</strong>
            </div>

            {errorPago && <p className="carrito-error">{errorPago}</p>}

            <button
              type="button"
              className="boton-pagar"
              onClick={handlePagar}
              disabled={pagando}
            >
              {pagando ? "Procesando pedido..." : "Pagar"}
            </button>

            <button
              type="button"
              className="boton-comprar"
              onClick={() => navigate("/Products")}
              disabled={pagando}
            >
              Seguir comprando
            </button>
          </div>
        </>
      )}
    </div>
  );
}


