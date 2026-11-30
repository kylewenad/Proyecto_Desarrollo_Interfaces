const API = "/api";
const USERS = `${API}/user`;
const TICKETS = `${API}/tickets`;
const PEDIDOS = `${API}/pedidos`;
const PRODUCTS = `${API}/productos`;

export const ENDPOINTS = {
  users: {
    create: `${USERS}/crearUsuario`,
    login: `${USERS}/login`,
    list: `${USERS}/`,
    profile: `${USERS}/profile`,
    updateRole: (id) => `${USERS}/${id}/rol`,
    delete: `${USERS}/eliminarUsuario`,
  },
  tickets: {
    create: `${TICKETS}/crearTicket`,
    list: `${TICKETS}/`,
    oneTicket: (id) => `${TICKETS}/idTicket/${id}`,
    addMessage: `${TICKETS}/agregarMensaje`,
    update: `${TICKETS}/modificarTicket`,
    delete: `${TICKETS}/eliminarTicket`
  },
  pedidos: {
    list: `${PEDIDOS}/`,
    unPedido: (id) =>`${PEDIDOS}/idPedido/${id}`,
    create: `${PEDIDOS}/crearPedido`,
    updateStatus: (id) => `${PEDIDOS}/actualizarEstado/${id}`,
    delete: (id) => `${PEDIDOS}/eliminarPedido/${id}`
  },

  productos: {
    list: `${PRODUCTS}/`,
    findByCategory: (categoria) => `${PRODUCTS}/categoria/${categoria}`,
    create: `${PRODUCTS}/crearProducto`,
    updateProduct: `${PRODUCTS}/modificarProducto`,
    delete: `${PRODUCTS}/eliminarProducto`
    
  }
};