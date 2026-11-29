import '../styles/Admin.css'
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Empleado() {

    const ESTADOS_TICKET = ["ABIERTO", "EN_PROGRESO", "RESUELTO", "CERRADO"];
    const PRIORIDADES_TICKET = ["BAJA", "MEDIA", "ALTA", "URGENTE"];

    const { token, user } = useAuth();
        
    // Variables para la gestion de TICKETS
    const [tickets, setTickets] = useState([]);
    const [cambiosTicket, setCambiosTicket] = useState({});
    const [respuestasTicket, setRespuestasTicket] = useState({});
    const [enviandoRespuesta, setEnviandoRespuesta] = useState({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");


    // Obtener datos de Pedidos, Tickets y Usuarios
    const cargarDatos = async () => {
        const authToken = token || localStorage.getItem("token");
        if (!authToken) {
            setError("Debes iniciar sesión para ver el panel de administración.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {

            const headers = { Authorization: `Bearer ${authToken}` };

            const [ resTickets ] = await Promise.all([
                fetch("/api/tickets/", { headers }),
            ]);

            const dataTickets = await resTickets.json().catch(() => ({}));

            if (!resTickets.ok) { throw new Error(dataTickets.error || "No se pudieron cargar los tickets."); }

            setTickets(dataTickets.resultados || dataTickets.datos || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // --- TICKETS ---
    const cambiarTextoRespuesta = (idTicket, texto) => {
        setRespuestasTicket((actuales) => ({
            ...actuales,
            [idTicket]: texto,
        }));
    };

    const responderTicket = async (ticket) => {
        const authToken = token || localStorage.getItem("token");
        const texto = (respuestasTicket[ticket.idTicket] || "").trim();
        if (!texto || !authToken) return;

        setMensaje("");
        setError("");
        setEnviandoRespuesta((actuales) => ({
            ...actuales,
            [ticket.idTicket]: true,
        }));

        try {
            const res = await fetch("/api/tickets/agregarMensaje", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${authToken}`,
                },
                body: JSON.stringify({
                    idTicket: ticket.idTicket,
                    text: texto,
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || data.mensaje || "No se pudo enviar la respuesta.");
            }

            const nuevoMensajeLocal = {
                text: texto,
                senderRole: "ADMINISTRADOR",
                createdAt: new Date().toISOString(),
            };

            setTickets((prev) =>
                prev.map((t) =>
                    t.idTicket === ticket.idTicket
                        ? { ...t, messages: [...(t.messages || []), nuevoMensajeLocal] }
                        : t
                )
            );

            setRespuestasTicket((actuales) => {
                const copia = { ...actuales };
                delete copia[ticket.idTicket];
                return copia;
            });

            setMensaje(`Respuesta enviada en el ticket #${ticket.idTicket}.`);
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviandoRespuesta((actuales) => ({
                ...actuales,
                [ticket.idTicket]: false,
            }));
        }
    };
              
    // Cargar consultas, pedidos y usuarios
    useEffect(() => {
        cargarDatos();
    }, [token]);
    
    //----------------TICKETS-----------
    const seleccionarCampoTicket = (idTicket, campo, valor) => {
        setCambiosTicket((actuales) => ({
            ...actuales,
            [idTicket]: {
                ...actuales[idTicket],
                [campo]: valor,
            },
        }));
    };

    const guardarCambiosTicket = async (ticket) => {
        
        const authToken = token || localStorage.getItem("token");

        const draft = cambiosTicket[ticket.idTicket];
        if (!draft || !authToken) return;

        const payload = { idTicket: ticket.idTicket };
        if (draft.status && draft.status !== ticket.status) {
            payload.status = draft.status;
        }
        if (draft.priority && draft.priority !== ticket.priority) {
            payload.priority = draft.priority;
        }

        if (!payload.status && !payload.priority) return;

        setMensaje("");
        setError("");

        try {
            const res = await fetch("/api/tickets/modificarTicket", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${authToken}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json().catch(() => ({}));
      
            if (!res.ok) {
                throw new Error(data.error || "No se pudo actualizar el ticket.");
            }

            const actualizado = (data && data.datos) || {};

            setTickets((prev) =>
                Array.isArray(prev)
                    ? prev.map((t) =>
                        t.idTicket === ticket.idTicket
                            ? {
                                ...t,
                                status: actualizado.status || payload.status || t.status,
                                priority: actualizado.priority || payload.priority || t.priority,
                              }
                            : t
                      )
                    : []
            );

            setCambiosTicket((actuales) => {
                const copia = { ...actuales };
                delete copia[ticket.idTicket];
                return copia;
            });

            setMensaje(`Ticket #${ticket.idTicket} actualizado correctamente.`);

        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return (
            <main className="admin">
                <h1>Panel de Empleado</h1>
                <p>Cargando datos...</p>
            </main>
        );
    }

    return (

        <main className="admin">

            <h1>Panel de Empleado</h1>

            {mensaje && <p className="admin-mensaje">{mensaje}</p>}
            {error && <p className="admin-error">{error}</p>}
                       

            <section>

                <h2>Gestión de consultas</h2>

                {tickets.length === 0 ? (

                    <p>No hay consultas registradas.</p>

                ) : (

                    tickets.map((ticket) => {

                        const draft = cambiosTicket[ticket.idTicket] || {};
                        const estadoActual = draft.status ?? ticket.status ?? "ABIERTO";
                        const prioridadActual =
                        draft.priority ?? ticket.priority ?? "MEDIA";
                        const hayCambios =
                            (draft.status && draft.status !== ticket.status) ||
                            (draft.priority && draft.priority !== ticket.priority);

                return (
                    <div className="consulta-card" key={ticket.idTicket || ticket._id}>
                    <h3>Ticket #{ticket.idTicket}</h3>

                    <div className="consulta-info"> 
                    <p>
                        <strong>Usuario:</strong>{" "}
                        {ticket.cliente?.username || ticket.email || "Cliente"}
                    </p>
                    <p>
                        <strong>Categoría:</strong> {ticket.category}
                    </p>
                    <p>
                        <strong>Asunto:</strong> {ticket.subject}
                    </p>
                    <p>
                        <strong>Fecha:</strong>{" "}
                        {ticket.createdAt
                        ? new Date(ticket.createdAt).toLocaleDateString()
                        : "-"}
                    </p>
                    <p>
                        <strong>Estado:</strong> {ticket.status}
                    </p>
                    <p>
                        <strong>Prioridad:</strong> {ticket.priority || "MEDIA"}
                    </p>
                    </div>

                    <div className="consulta-mensaje">
                        <h4>Conversación</h4>
                        {(ticket.messages || []).length === 0 ? (
                            <p>Sin mensajes.</p>
                        ) : (
                            (ticket.messages || []).map((msg, idx) => (
                                <div key={msg._id || idx} className="ticket-mensaje-item">
                                    <strong>{msg.senderRole || msg.autor || "Usuario"}:</strong>{" "}
                                    <span>{msg.text || msg.mensaje}</span>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="consulta-respuesta">
                        <textarea
                            rows="3"
                            placeholder="Escribe una respuesta para el cliente..."
                            value={respuestasTicket[ticket.idTicket] || ""}
                            onChange={(e) => cambiarTextoRespuesta(ticket.idTicket, e.target.value)}/>
                        <button
                            type="button"
                            onClick={() => responderTicket(ticket)}
                            disabled={
                                !(respuestasTicket[ticket.idTicket] || "").trim() ||
                                Boolean(enviandoRespuesta[ticket.idTicket])
                            }>
                            {enviandoRespuesta[ticket.idTicket] ? "Enviando..." : "Responder ticket"}
                        </button>
                    </div>

                    <div className="consulta-estado">
                        <label>Estado:</label>
                        <select
                            value={estadoActual}
                            onChange={(e) =>
                                seleccionarCampoTicket(
                                ticket.idTicket,
                                "status",
                                e.target.value
                            )}>
                            {ESTADOS_TICKET.map((st) => (
                                <option key={st} value={st}>
                                    {st}
                                </option>
                            ))}
                        </select>

                        <label>Prioridad:</label>
                        <select
                            value={prioridadActual}
                            onChange={(e) =>
                            seleccionarCampoTicket(
                                ticket.idTicket,
                                "priority",
                                e.target.value
                            )}>
                            {PRIORIDADES_TICKET.map((pr) => (
                            <option key={pr} value={pr}>
                                {pr}
                            </option>
                            ))}
                        </select>

                        <button
                            className="guardar-estado-btn"
                            onClick={() => guardarCambiosTicket(ticket)}
                            disabled={!hayCambios}>
                                Guardar ticket
                        </button>

                    </div>

                </div>

            )}))  }
                
            </section>

        </main>
    );
}