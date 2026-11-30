import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ENDPOINTS } from "../services/enpoints";
import "../styles/contact.css";

export default function Contact() {
  const { user, token } = useAuth();

  //Variables para Nuevo Ticket
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");

  const [loading, setLoading] = useState(false);
  const [mensajeExito, setMensajeExito] = useState("");
  const [error, setError] = useState("");

// Historial de tickets del usuario
  const [misTickets, setMisTickets] = useState([]);
  const [cargandoTickets, setCargandoTickets] = useState(false);
  const [errorTickets, setErrorTickets] = useState("");
  const [respuestas, setRespuestas] = useState({});
  const [enviandoMensaje, setEnviandoMensaje] = useState({});

  const cargarMisTickets = async () =>{
    const authToken = token || localStorage.getItem("token");
    if (!authToken) {
      setMisTickets([]);
      return;
    }

  setCargandoTickets(true);
  setErrorTickets("");

  try {
      const res = await fetch(ENDPOINTS.tickets.list, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "No se pudo cargar tu historial de tickets.");
      }

      const lista = data.resultados || data.datos || [];
      setMisTickets(Array.isArray(lista) ? lista : []);
    } catch (err) {
      setErrorTickets(err.message);
    } finally {
      setCargandoTickets(false);
    }
  };

  useEffect(() => {
    cargarMisTickets();
  }, [token]);

  // Crear ticket Nuevo
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensajeExito("");

    const authToken = token || localStorage.getItem("token");
    if (!authToken) {
      setError("Debes iniciar sesión para enviar un ticket.");
      return;
    }

    if(!category){
      setError("Debes seleccionar el tipo de consulta..");
      return;

    }

    if (!subject.trim() || !text.trim()) {
      setError("El asunto y el mensaje son obligatorios.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch( ENDPOINTS.tickets.create, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          subject: subject.trim(),
          category,
          text: text.trim(),
        }),
      });
      
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "No se pudo enviar el ticket.");
      }

      setMensajeExito(
        data.datos?.idTicket
          ? `Ticket #${data.datos.idTicket} enviado correctamente.`
          : data.mensaje || "Ticket enviado correctamente."
      );
      setSubject("");
      setText("");
      await cargarMisTickets();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Añadir mensaje a un ticket existente
  const enviarRespuestaCliente = async (idTicket) => {
    const authToken = token || localStorage.getItem("token");
    const texto = (respuestas[idTicket] || "").trim();
    if (!authToken || !texto) return;

    setErrorTickets("");
    setEnviandoMensaje((prev) => ({ ...prev, [idTicket]: true }));
    try {
      const res = await fetch(ENDPOINTS.tickets.addMessage, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          idTicket,
          text: texto,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "No se pudo enviar tu mensaje.");
      }

    const ticketActualizado = data && data.datos;
      setMisTickets((prev) =>
        prev.map((t) => {
          if (t.idTicket !== idTicket) return t;
          if (ticketActualizado && Array.isArray(ticketActualizado.messages)) {
            return { ...t, ...ticketActualizado };
          }
          return {
            ...t,
            messages: [
              ...(t.messages || []),
              {
                text: texto,
                senderRole: user?.rol || "CLIENTE",
                createdAt: new Date().toISOString(),
              },
            ],
          };
        })
      );

      setRespuestas((prev) => {
        const copia = { ...prev };
        delete copia[idTicket];
        return copia;
      });
    } catch (err) {
      setErrorTickets(err.message);
    } finally {
      setEnviandoMensaje((prev) => ({ ...prev, [idTicket]: false }));
    }
  };

  return (
    <>
    <div className="contact">
      <h1>Contacto</h1>

      <p className="contact-intro">
        ¿Tienes alguna pregunta sobre nuestros productos, pedidos o
        colaboraciones? Estaremos encantados de ayudarte.
      </p>

      <div className="contact-container">
        <div className="contact-form">
          <h2>Envíanos un mensaje</h2>

          {user && (
            <p className="contact-user-info">
              Enviando como <strong>{user.username}</strong> ({user.email})
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="PEDIDOS">Pedidos</option>
              <option value="DEVOLUCIONES">Devoluciones</option>
              <option value="PAGOS">Soporte</option>
              <option value="CUENTA">Cuenta</option>
              <option value="PRODUCTOS">Productos</option>
              <option value="OTROS">Otros</option>
            </select>

            <input
              type="text"
              placeholder="Asunto"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

            <textarea
              placeholder="Escribe tu mensaje..."
              rows="6"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Enviando..." : "Enviar"}
            </button>
          </form>

          {mensajeExito && <p className="contact-success">{mensajeExito}</p>}
          {error && <p className="contact-error">{error}</p>}
        </div>

        <div className="contact-info">
          <h2>Información de contacto</h2>
          <p><strong>Email:</strong> contacto@zapstep.com</p>
          <p><strong>Teléfono:</strong> +34 600 123 456</p>
          <p><strong>Dirección:</strong> Madrid, España</p>
          <p><strong>Horario:</strong> Lunes a Viernes, 09:00 - 18:00</p>
        </div>       
        
        {/* HISTORIAL DE TICKETS DEL CLIENTE */}
      <div className="contact-container">
        <div className="contact-form">
        <h2>Mis consultas y mensajes</h2>

        {!useAuth() ? (
          <p>Inicia sesión para ver tus tickets anteriores y las respuestas del equipo.</p>
        ) : cargandoTickets ? (
          <p>Cargando historial...</p>
        ) : errorTickets ? (
          <p className="contact-error">{errorTickets}</p>
        ) : misTickets.length === 0 ? (
          <p>Aún no has enviado ningún ticket.</p>
        ) : (
          misTickets.map((ticket) => {
            const cerrado = ticket.status === "CERRADO";

            return (
              <div className="ticket-history-card" key={ticket.idTicket || ticket._id}>
                <div className="ticket-history-header">
                  <h3>
                    Ticket #{ticket.idTicket} — {ticket.subject}
                  </h3>
                  <p>
                    <strong>Categoría:</strong> {ticket.category} |{" "}
                    <strong>Estado:</strong> {ticket.status}
                  </p>
                </div>

                <div className="ticket-history-messages">
                  {(ticket.messages || []).map((msg, idx) => {
                    const esAdmin =
                      (msg.senderRole || msg.autor || "").toUpperCase() ===
                      "ADMINISTRADOR";

                    return (
                      <div
                        key={msg._id || idx}
                        className={`ticket-msg ${esAdmin ? "ticket-msg-admin" : "ticket-msg-user"}`}
                      >
                        <strong>{esAdmin ? "Soporte" : "Tú"}:</strong>{" "}
                        <span>{msg.text || msg.mensaje}</span>
                        {msg.createdAt && (
                          <small>
                            {" "}
                            ({new Date(msg.createdAt).toLocaleString()})
                          </small>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!cerrado && (
                  <div className="ticket-history-reply">
                    <textarea
                      rows="2"
                      placeholder="Añadir otro mensaje a este ticket..."
                      value={respuestas[ticket.idTicket] || ""}
                      onChange={(e) =>
                        setRespuestas((prev) => ({
                          ...prev,
                          [ticket.idTicket]: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => enviarRespuestaCliente(ticket.idTicket)}
                      disabled={
                        !(respuestas[ticket.idTicket] || "").trim() ||
                        Boolean(enviandoMensaje[ticket.idTicket])
                      }
                    >
                      {enviandoMensaje[ticket.idTicket]
                        ? "Enviando..."
                        : "Responder"}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>    
      </div>
      </div>

    </div>
    </>
  );
}