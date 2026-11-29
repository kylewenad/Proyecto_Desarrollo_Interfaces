import '../styles/Admin.css'
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

import businessClassic from "../assets/buissnescls.jpg";
import runningMax from "../assets/running_max.jpg";
import casualStreet from "../assets/casual_st.jpg";
import sportsRunner from "../assets/sp.jpg";
import botaTrenk from "../assets/bota_trenk.jpg";
import SneakerWhite from "../assets/snw.jpg";
import UrbanLeather from "../assets/urle.jpg";
import MocasinPr from "../assets/moca.jpg";
import UrbanAdventure from "../assets/avu.jpg";
import ClassicBrown from "../assets/brcl.jpg";
import EleganceH from "../assets/eleganceHeels.jpg";
import CasualC from "../assets/casualConfort.jpg";
import SportsW from "../assets/SportsWomanPro.webp";
import BotaF from "../assets/botaFash.avif";
import sanSummer from "../assets/summer.jpg";
import snw from "../assets/sn.avif";
import clblack from "../assets/clb.jpg";
import offmu from "../assets/offm.jpg";
import runkblue from "../assets/rnb.jpg";
import rrosa from "../assets/rr.jpg";
import urbanG from "../assets/rosa.jpg";
import botak from "../assets/botak.avif";
import sank from "../assets/sank.jpg";
import sk from "../assets/sk2.jpg";
import snju from "../assets/snju.avif";

const IMAGENES_POR_ID = {
  1: businessClassic,
  2: runningMax,
  3: casualStreet,
  4: sportsRunner,
  5: botaTrenk,
  6: SneakerWhite,
  7: UrbanLeather,
  8: MocasinPr,
  9: UrbanAdventure,
  10: ClassicBrown,
  11: EleganceH,
  12: CasualC,
  13: SportsW,
  14: BotaF,
  15: sanSummer,
  16: snw,
  17: clblack,
  18: offmu,
  19: runkblue,
  20: rrosa,
  21: snju,
  22: sk,
  23: sank,
  24: botak,
  25: urbanG,
};

export default function Admin() {

    const ROLES_DISPONIBLES = ["CLIENTE", "EMPLEADO", "ADMINISTRADOR"];
    const ESTADOS_PEDIDO = ["PENDIENTE", "PAGADO", "ENVIADO", "CANCELADO"];
    const ESTADOS_TICKET = ["ABIERTO", "EN_PROGRESO", "RESUELTO", "CERRADO"];
    const PRIORIDADES_TICKET = ["BAJA", "MEDIA", "ALTA", "URGENTE"];

    //Validación de sesión de administrador mediante token
    const { token, user } = useAuth();
    
    const [pedidos, setPedidos] = useState([]);
    const [estadosTemporales, setEstadosTemporales] = useState({});
    const [guardandoPedido, setGuardandoPedido] = useState({});
    
    // Variables para la gestion de TICKETS
    const [tickets, setTickets] = useState([]);
    const [cambiosTicket, setCambiosTicket] = useState({});
    const [respuestasTicket, setRespuestasTicket] = useState({});
    const [enviandoRespuesta, setEnviandoRespuesta] = useState({});

    //Variables para la gestion de USUARIOS
    const [usuarios, setUsuarios] = useState([]);
    const [rolesTemporales, setRolesTemporales] = useState({});
    const [guardandoUsuario, setGuardandoUsuario] = useState({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    const obtenerIdUsuario = (usuario) => usuario?._id ?? usuario?.id;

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

            const [resPedidos, resTickets, resUsers] = await Promise.all([
                fetch("/api/pedidos/", { headers }),
                fetch("/api/tickets/", { headers }),
                fetch("/api/user/", { headers })
            ]);

            const dataPedidos = await resPedidos.json().catch(() => ({}));
            const dataTickets = await resTickets.json().catch(() => ({}));
            const dataUsers = await resUsers.json().catch(() => ({}));

            if (!resPedidos.ok) { throw new Error(dataPedidos.error || "No se pudieron cargar los pedidos."); }
            if (!resTickets.ok) { throw new Error(dataTickets.error || "No se pudieron cargar los tickets."); }
            if (!resUsers.ok) { throw new Error(dataUsers.error || "No se pudieron cargar los usuarios."); }

            setPedidos(dataPedidos.datos || dataPedidos.resultados || []);
            setTickets(dataTickets.resultados || dataTickets.datos || []);
            setUsuarios(dataUsers.resultados || dataUsers.datos || []);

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
    
    
    // --- PEDIDOS --- 
    const seleccionarEstadoPedido = (id, nuevoEstado) => {
        setEstadosTemporales((actuales) => ({ //función flecha , representa estado actual
            ...actuales, //... operador spread , copia todo lo que tenemos guardado
            [id]: nuevoEstado, //guardamos el estado selecionado usando el id del pedido como clave
        }));// Guardar definitivamente el estado
    };

    const guardarEstadoPedido = async (pedido) => { //identifica el pedido que queremos guardar
        const idPedido = pedido._id ?? pedido.id;
        const nuevoEstado = estadosTemporales[idPedido]; //buscamos el estado temporal
        const authToken = token || localStorage.getItem("token");
        
        if (!nuevoEstado || !authToken || nuevoEstado === pedido.estado) return; // comprobamos si existe nuevo estado

        setMensaje("");
        setError("");
        setGuardandoPedido((prev) => ({ ...prev, [idPedido]: true }));

        try {
            
            const res = await fetch(`/api/pedidos/actualizarEstado/${idPedido}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${authToken}`,
                },
                body: JSON.stringify({ estado: nuevoEstado }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || "No se pudo actualizar el estado del pedido.");
            }

            setPedidos((prev) =>
                prev.map((p) =>
                    (p._id ?? p.id) === idPedido ? { ...p, estado: nuevoEstado } : p
                )
            );

            setEstadosTemporales((actuales) => { //limpiar el estado temporal
                const copia = { ...actuales }; // creamos copia del obj actual
                delete copia[idPedido]; //elimnamos estado temporal
                return copia; // decolvemos obj actualizado
            });

            setMensaje(`Estado del pedido #${idPedido} actualizado a ${nuevoEstado}.`);
        } catch (err) {
            setError(err.message);
        } finally {
            setGuardandoPedido((prev) => ({ ...prev, [idPedido]: false }));
        }
    };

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

    // --- USUARIOS ---
    const seleccionarRolUsuario = (idUsuario, nuevoRol) => {
        setRolesTemporales((actuales) => ({ //función flecha , representa estado actual
            ...actuales, //... operador spread , copia todo lo que tenemos guardado
            [idUsuario]: nuevoRol, //guardamos el rol seleccionado usando el id del usuario como clave
        }));
    };

    const guardarRolUsuario = async (usuarioItem) => { //identifica el usuario que queremos guardar
        const idUsuario = obtenerIdUsuario(usuarioItem);
        const rolNuevo = rolesTemporales[idUsuario]; //buscamos el rol temporal
        const authToken = token || localStorage.getItem("token");

        if (!idUsuario || !rolNuevo || !authToken || rolNuevo === usuarioItem.rol) return; //comprobamos si existe nuevo rol

        setMensaje("");
        setError("");
        setGuardandoUsuario((prev) => ({ ...prev, [idUsuario]: true }));

        try {
            const res = await fetch(`/api/user/${idUsuario}/rol`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${authToken}`,
                },
                body: JSON.stringify({ rol: rolNuevo }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || "No se pudo actualizar el rol del usuario.");
            }

            const rolFinal = data?.user?.rol || rolNuevo;

            setUsuarios((prev) =>
                prev.map((u) =>
                    obtenerIdUsuario(u) === idUsuario ? { ...u, rol: rolFinal } : u
                )
            );

            setRolesTemporales((actuales) => { //limpiar el rol temporal
                const copia = { ...actuales }; //creamos copia del obj actual
                delete copia[idUsuario]; //eliminamos rol temporal
                return copia; //devolvemos obj actualizado
            });

            setMensaje(`Rol de ${usuarioItem.username} actualizado a ${rolFinal}.`);
        } catch (err) {
            setError(err.message);
        } finally {
            setGuardandoUsuario((prev) => ({ ...prev, [idUsuario]: false }));
        }
    };

    const eliminarUsuario = async (usuarioItem) => { //identifica el usuario que queremos eliminar
        const idUsuario = obtenerIdUsuario(usuarioItem);
        const authToken = token || localStorage.getItem("token");

        if (!usuarioItem.username || !authToken) return;

        const confirmar = window.confirm(
            `¿Seguro que deseas eliminar al usuario "${usuarioItem.username}"?`
        );
        if (!confirmar) return;

        setMensaje("");
        setError("");
        setGuardandoUsuario((prev) => ({ ...prev, [idUsuario]: true }));

        try {
            const res = await fetch("/api/user/eliminarUsuario", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${authToken}`,
                },
                body: JSON.stringify({ username: usuarioItem.username }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || "No se pudo eliminar el usuario.");
            }

            setUsuarios((prev) =>
                prev.filter((u) => obtenerIdUsuario(u) !== idUsuario)
            );

            setMensaje(`Usuario ${usuarioItem.username} eliminado correctamente.`);
        } catch (err) {
            setError(err.message);
        } finally {
            setGuardandoUsuario((prev) => ({ ...prev, [idUsuario]: false }));
        }
    };

    if (loading) {
        return (
            <main className="admin">
                <h1>Panel de administración</h1>
                <p>Cargando datos...</p>
            </main>
        );
    }

    return (

        <main className="admin">

            <h1>Panel de administración</h1>

            {mensaje && <p className="admin-mensaje">{mensaje}</p>}
            {error && <p className="admin-error">{error}</p>}
                       
            <section>

                <h2>Gestión de pedidos</h2>

                {pedidos.length === 0 ? (
                    <p>No hay pedidos registrados.</p> //si el array esta vacio
                ) : (

                    pedidos.map((pedido) => {// si hay pedidos recorremos el array y mostramos cada uno
                        const idPedido = pedido._id ?? pedido.id;
                        const usuarioObj =
                            pedido.usuario && typeof pedido.usuario === "object"
                            ? pedido.usuario
                            : null;
                        const nombreUsuario =
                            usuarioObj?.username ||
                            usuarioObj?.nombre ||
                            usuarioObj?.email ||
                            pedido.usuario ||
                            "Usuario desconocido";
                        
                        const estadoSeleccionado =
                            estadosTemporales[idPedido] ?? pedido.estado;

                        return (

                        <div className="pedido-admin-card" key={idPedido}> 

                            <h3>Pedido #{idPedido}</h3>

                            <div className="pedido-admin-info">

                                <p><strong>Usuario:</strong> {nombreUsuario}</p>
                                <p><strong>Fecha:</strong>{" "}
                                    {pedido.createdAt
                                        ? new Date(pedido.createdAt).toLocaleDateString()
                                        : pedido.fecha || "-"}
                                </p>
                                <p><strong>Total:</strong>{" "}
                                    {Number(pedido.total).toFixed(2)} €
                                </p>
                                <p><strong>Estado actual:</strong>{" "}
                                    {pedido.estado}
                                </p>
                            </div>

                            <h4>Productos</h4>
                            
                            {(pedido.productos || []).map((item, index) => {// recorremos lo que hay dentro de cada pedido
                                const prodObj =
                                    item.producto && typeof item.producto === "object"
                                    ? item.producto
                                    : {};
                                const prodId = Number(prodObj._id ?? item.producto ?? index);
                                const imgSrc = IMAGENES_POR_ID[prodId] || "";

                                return (
                                    <div
                                        className="pedido-admin-producto"
                                        key={`${idPedido}-${prodId}-${index}`} // clave el pedido + el producto + la pos del producto
                                    >

                                        {imgSrc && (
                                            <img
                                                src={imgSrc}
                                                alt={prodObj.nombre || `Producto #${prodId}`}
                                                width="80"
                                            />
                                        )}

                                        <div>
                                            <h4>{prodObj.nombre || `Producto #${prodId}`}</h4>
                                            <p>Talla: {item.talla}</p>
                                            <p>Cantidad: {item.cantidad || 1}</p>
                                            <p>Precio: {" "} 
                                                {Number(
                                                    item.precioUnitario ?? prodObj.precio ?? 0
                                                    ).toFixed(2)}{" "}€
                                            </p>

                                        </div>

                                    </div>

                                    )
                                }) 
                            }

                            <div className="pedido-admin-estado">

                                <label>Actualizar estado:</label>

                                <select //crea menu desplegable
                                    value={estadoSeleccionado} //seleccion del estado                                      
                                    onChange={(e) => //evento que se ejecuata cuando se cambia de opcion
                                        seleccionarEstadoPedido(idPedido, e.target.value) 
                                    }
                                >
                                    {ESTADOS_PEDIDO.map((estado) => 
                                        <option key={estado} value={estado ?? "PENDIENTE"}>
                                            {estado}
                                        </option>
                                    )}
                                </select>   

                                <button //para guardar un estado temporal 
                                    type="button"
                                    className="guardar-estado-btn"
                                    onClick={() => guardarEstadoPedido(pedido)}
                                    disabled={ // desactiva el btn cuando no es necesario guaradar
                                        !estadosTemporales[idPedido] || //no hay estado temporal o
                                        estadosTemporales[idPedido] === pedido.estado || // estado temporal = estado actual
                                        Boolean(guardandoPedido[idPedido])
                                    }
                                >
                                {guardandoPedido[idPedido]
                                    ? "Guardando..."
                                    : "Guardar estado"}
                                </button>
                            </div>                            
                        </div>
                    );
                })
            )}
            </section>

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

            <section>

                <h2>Gestión de usuarios</h2>
                
                {usuarios.length === 0 ? (
                    <p>No hay usuarios registrados.</p> //si el array esta vacio
                ) : (
                    usuarios.map((usuarioItem) => { //si hay usuarios recorremos el array y mostramos cada uno
                        const idUsuario = obtenerIdUsuario(usuarioItem);
                        const rolActual = usuarioItem.rol || "CLIENTE";
                        const rolSeleccionado = rolesTemporales[idUsuario] ?? rolActual;
                        const esMiCuenta =
                            Boolean(user?.username) &&
                            usuarioItem.username?.trim() === user.username.trim();
                        const estaOcupado = Boolean(guardandoUsuario[idUsuario]);

                        return (
                            <div className="consulta-card" key={idUsuario}>

                                <h3>{usuarioItem.username}</h3>

                                <div className="consulta-info">
                                    <p><strong>Email:</strong> {usuarioItem.email}</p>
                                    <p><strong>Rol actual:</strong> {rolActual}</p>
                                </div>

                                <div className="consulta-estado">
                                    <label>Actualizar rol:</label>

                                    <select //crea menu desplegable
                                        value={rolSeleccionado} //seleccion del rol
                                        onChange={(e) => //evento que se ejecuta cuando se cambia de opcion
                                            seleccionarRolUsuario(idUsuario, e.target.value)
                                        }
                                        disabled={estaOcupado}
                                    >
                                        {ROLES_DISPONIBLES.map((rol) => (
                                            <option key={rol} value={rol}>
                                                {rol}
                                            </option>
                                        ))}
                                    </select>

                                    <button //para guardar un rol temporal
                                        type="button"
                                        className="guardar-estado-btn"
                                        onClick={() => guardarRolUsuario(usuarioItem)}
                                        disabled={ //desactiva el btn cuando no es necesario guardar
                                            !rolesTemporales[idUsuario] || //no hay rol temporal o
                                            rolesTemporales[idUsuario] === rolActual || //rol temporal = rol actual
                                            estaOcupado
                                        }
                                    >
                                        {estaOcupado ? "Guardando..." : "Guardar rol"}
                                    </button>

                                    <button //para eliminar usuario
                                        type="button"
                                        onClick={() => eliminarUsuario(usuarioItem)}
                                        disabled={esMiCuenta || estaOcupado}
                                    >
                                        Eliminar usuario
                                    </button>
                                </div>

                            </div>
                        );
                    })
                )}

            </section>
        </main>
    );
}