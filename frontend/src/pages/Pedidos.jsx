import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ENDPOINTS } from "../services/enpoints";
import "../styles/pedidos.css";

export default function Pedidos() {

  const { token } = useAuth();

  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const cargarPedidos = async () => {
      
      //Verificacion de inicio sesión
      const authToken = token || localStorage.getItem("token");
      
      //Si no se ha iniciado, manda un mensaje de error y no carga la página.
      if (!authToken) {
        setError("Debes iniciar sesión para ver tus pedidos.");
        setLoading(false);
        return;
      }

      //Si se ha iniciado sesión, carga la página de pedidos.
      setLoading(true);
      setError("");

      try {

        const res = await fetch(ENDPOINTS.pedidos.list, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "No se pudieron cargar tus pedidos.");
        }

        const lista = data.datos || data.resultados || [];
        setPedidos(Array.isArray(lista) ? lista : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    cargarPedidos();
  }, [token]);

  if (loading) {
    return (
      <div className="pedidos-container">
        <h1>Mis pedidos</h1>
        <p>Cargando tus pedidos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pedidos-container">
        <h1>Mis pedidos</h1>
        <p className="pedidos-error">{error}</p>
      </div>
    );
  }
  
  return (
    <div className="pedidos-container">
      <h1>Mis pedidos</h1>

      {pedidos.length === 0 ? (
        <p>No tienes pedidos realizados.</p>
      ) : (
        pedidos.map((pedido) => (
          <div className="pedido-card" key={pedido._id}>
            <h3>Pedido #{pedido._id}</h3>

            <p>
              Fecha:{" "}
              {pedido.createdAt
                ? new Date(pedido.createdAt).toLocaleDateString()
                : pedido.fecha || "-"}
            </p>

            <p>
              Estado: <strong>{pedido.estado}</strong>
            </p>

            {(pedido.productos || []).map((item, index) => {
              const prod =
                item.producto && typeof item.producto === "object"
                  ? item.producto
                  : {};
              const prodId = prod._id ?? item.producto ?? index;

              return (
                <div key={`${pedido._id}-${prodId}-${index}`}>
                  <h4>{prod.nombre || `Producto #${prodId}`}</h4>
                  {item.talla && <p>Talla: {item.talla}</p>}
                  <p>Cantidad: {item.cantidad || 1}</p>
                  <p>
                    Precio unitario:{" "}
                    {Number(item.precioUnitario ?? prod.precio ?? 0).toFixed(2)} €
                  </p>
                </div>
              );
            })}

            <h3>Total: {Number(pedido.total || 0).toFixed(2)} €</h3>
          </div>
        ))
      )}
    </div>
  );
}