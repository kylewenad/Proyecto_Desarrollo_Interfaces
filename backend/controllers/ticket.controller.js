const mongoose = require('mongoose');

const Ticket = require('../models/ticket.model');
const Usuario = require('../models/user.model');
const Contador = require('../models/contador.model');

const CATEGORIAS_VALIDAS =  ['PEDIDOS', 'DEVOLUCIONES', 'PAGOS', 'CUENTA', 'PRODUCTOS', 'OTROS'];
const ESTADOS_VALIDOS = ['ABIERTO', 'EN_PROGRESO', 'RESUELTO', 'CERRADO'];
const PRIORIDADES_VALIDAS = ['BAJA', 'MEDIA', 'ALTA', 'URGENTE'];

async function obtenerSiguienteId(nombreSecuencia) {
    const contador = await Contador.findOneAndUpdate(
        { _id: nombreSecuencia },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
    );
    return contador.seq;
}

class TicketController{

// Crear ticket
    async crearTicket (req, res) {
        try {
            const { subject, category, text } = req.body;

            if (!subject || !category || !text) {
                return res.status(400).json({
                    error: 'El asunto, la categoría y el mensaje inicial son obligatorios.'
                });
            }

            const userId = req.user.id;
            const emailCliente = req.user.email;
            const rolUsuario = req.user.rol;

            if (!userId || !emailCliente || !rolUsuario) {
                return res.status(401).json({ error: 'No se pudo obtener datos del cliente.' });
            }

          const nextIdTicket = await obtenerSiguienteId('ticket');

            const ticket = new Ticket({
                idTicket: nextIdTicket, 
                cliente: userId,
                email: emailCliente,
                subject: subject,
                category: category.toUpperCase(),
                messages: [
                    {
                        sender: userId,
                        senderRole: rolUsuario,
                        text: text.trim()
                    }
                ],
                statusHistory: [
                    {
                        oldStatus: null,
                        newStatus: 'ABIERTO',
                        changedBy: userId
                    }
                ]
            });

            const ticketCreado = await ticket.save();

            return res.status(201).json({
                mensaje: 'Ticket creado correctamente.',
                datos: ticketCreado
            });
        
        } catch (error) {
    
            console.error('Fallo al crear el ticket:', error);
            return res.status(500).json({ error: 'Error interno del servidor al crear el ticket.' });
        }
    };

// Mostrar tickets (todos para personal, solo propios para CLIENTE)
    async findAll(req, res) {
    try {
        const filtro = {}; // Para buscar por rol de Cliente o Empleado
        const rolActual = req.user.rol; // Obtener el rol

        if (rolActual === 'CLIENTE') {
            filtro.cliente = req.user.id; // Si es cliente, filtra por tickets de ese CLIENTE
        } else if (rolActual === 'EMPLEADO') {
            filtro.empleado = req.user.id; // Si es empleado, filtra por tickets asignados a ese EMPLEADO
        }
        // Si es ADMINISTRADOR, filtro se queda vacío ({}) para traer todos los tickets

        const ticketsObtenidos = await Ticket.find(filtro)
            .populate('cliente', 'username email')
            .populate('empleado', 'username email')
            .sort({ createdAt: -1 });

        return res.status(200).json({ // Muestra todos los tickets encontrados
            mensaje: 'Tickets encontrados.',
            total: ticketsObtenidos.length,
            resultados: ticketsObtenidos
        });
    } catch (error) {
        console.error('Error findAll tickets:', error);
        return res.status(500).json({ error: error.message });
    }
}

// Buscar ticket por ID
    async findByIdTicket(req, res) {
    try {
        const { id } = req.params;
        const rolActual = req.user.rol;

        const tieneAccesoATicket = (ticket, usuario) => {
            const userId = String(usuario?._id || usuario?.id || "");
            if (rolActual === "ADMINISTRADOR") return true;
            if (rolActual === "CLIENTE") {
                return Boolean(userId) && String(ticket.cliente) === userId;
            }
            if (rolActual === "EMPLEADO") {
                return Boolean(userId) && ticket.empleado && String(ticket.empleado) === userId;
            }
            return false;
        };

        if (!id) {
            return res.status(400).json({ error: "Ticket no es valido." });
        }

        const ticketResultado = await Ticket.findOne({ idTicket: id });

        if (!ticketResultado) {
            return res.status(404).json({ error: "Ticket no encontrado." });
        }

        if (tieneAccesoATicket(ticketResultado, req.user)) {
            return res.status(200).json({
                mensaje: "Ticket encontrado.",
                datos: ticketResultado,
            });
        }

        return res.status(403).json({ error: "No tienes permiso para ver este ticket." });
    } catch (error) {
        console.error("Fallo al buscar el ticket por ID:", error);
        return res.status(500).json({ error: "Error interno del servidor al buscar el ticket." });
    }
}

// Añadir mensaje a un ticket
    async addMessage(req, res)  {
        try {
           
            const { idTicket, text } = req.body;
            const rolActual = req.user.rol;

            const tieneAccesoATicket = (ticket, usuario) => {
                const userId = String(usuario._id);
                if (rolActual === "ADMINISTRADOR") return true;
                if (rolActual === "CLIENTE") return String(ticket.cliente) === userId;
                if (rolActual === "EMPLEADO") return ticket.empleado && String(ticket.empleado) === userId;
                return false;
            };

            if(!idTicket){
                return res.status(400).json({error: "Ticket no es valido."})
            }

            if ( !text || !text.trim()) {
                return res.status(400).json({ error: 'El texto del mensaje es obligatorio.' });
            }

            const ticketResultado = await Ticket.findOne({idTicket: idTicket});

            if (!ticketResultado) {
                return res.status(404).json({ error: 'Ticket no encontrado.' });
            }
            
            if(tieneAccesoATicket === true) {
                ticketResultado.messages.push({
                    sender: req.user.id,
                    senderRole: req.user.rol,
                    text: text.trim()
                });

            const resultado = await ticketResultado.save();

            return res.status(200).json({
                mensaje: 'Mensaje añadido correctamente.',
                datos: resultado
            });
        }
        } catch (error) {
            console.error('Fallo al añadir mensaje al ticket:', error);
            return res.status(500).json({ error: 'Error interno del servidor al añadir el mensaje.' });
        }
    };


// Actualizar estado y/o prioridad
    async actualizarTicket(req, res) {
        try {
    
            const { idTicket, status, priority } = req.body;
            const rolActual = req.user.rol;

            const tieneAccesoATicket = (ticket, usuario) => {
                const userId = String(usuario._id);
                if (rolActual === "ADMINISTRADOR") return true;
                if (rolActual === "CLIENTE") return String(ticket.cliente) === userId;
                if (rolActual === "EMPLEADO") return ticket.empleado && String(ticket.empleado) === userId;
                return false;
            };

            if(!idTicket){
                return res.status(400).json({error: "Ticket no es valido."})
            }


            if (priority !== undefined && tieneAccesoATicket === true) {
                return res.status(403).json({
                    error: 'Solo un ADMINISTRADOR puede cambiar la prioridad del ticket.'
                });
            }

            const ticket = await Ticket.findOne({idTicket: idTicket});

            if (!ticket) {
                return res.status(404).json({ error: 'Ticket no encontrado.' });
            }

            if (status !== undefined) {
                const nuevoEstado = status.toUpperCase();
                if (!ESTADOS_VALIDOS.includes(nuevoEstado)) {
                    return res.status(400).json({ error: 'El estado indicado no es válido.' });
                }

                if (ticket.status !== nuevoEstado) {
                    ticket.statusHistory.push({
                        oldStatus: ticket.status,
                        newStatus: nuevoEstado,
                        changedBy: req.user.id
                    });
                    ticket.status = nuevoEstado;
                }
            }

            if (priority !== undefined) {
                const nuevaPrioridad = priority.toUpperCase();
                if (!PRIORIDADES_VALIDAS.includes(nuevaPrioridad)) {
                    return res.status(400).json({ error: 'La prioridad indicada no es válida.' });
                }
                ticket.priority = nuevaPrioridad;
            }

            const resultado = await ticket.save();

            return res.status(200).json({
                mensaje: 'Ticket actualizado correctamente.',
                datos: resultado
            });
        } catch (error) {
            console.error('Fallo al actualizar el ticket:', error);
            return res.status(500).json({ error: 'Error interno del servidor al actualizar el ticket.' });
        }
    };

// Eliminar ticket
    async deleteTicket(req, res) {
        try {
            const { idTicket } = req.body;
            const rolActual = req.user.rol;

             if(!idTicket){
                return res.status(400).json({error: "Ticket no es valido."})
            }
           
            
            if(rolActual !== "ADMINISTRADOR"){
                return res.status(405).json({ error: "Debes ser Administrador para eliminar el ticket."})
            }

            const resultado = await Ticket.findOneAndDelete({idTicket: idTicket});

            return res.status(200).json({mensaje: 'Ticket eliminado correctamente.'});

        } catch (error) {
            console.error('Fallo al buscar el ticket por ID:', error);
            return res.status(500).json({ error: 'Error interno del servidor al buscar el ticket.' });
        }
    };
}
module.exports = new TicketController();