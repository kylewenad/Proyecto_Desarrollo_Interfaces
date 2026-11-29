# Tienda ZapStep - Plataforma web, con sistema de Tickets y Pedidos.

Aplicación web desarrollada con **React**, **Node.js / Express** y **MongoDB** que integra 
**API REST** construida para gestionar el catálogo de una tienda online de zapatos, con sistema de tickets,
control de roles y gestión de pedidos.

## Estructura del proyecto

	├── backend/
	│   ├── config/         # Conexión a BD
	│   ├── controllers/    # Lógica de negocio (pedidos, tickets, usuarios, productos)
	│   ├── data/           # Productos y Tickets
	│   ├── middlewares/    # Verificación de token JWT, roles y propiedad de recursos
	│   ├── models/         # Esquemas de Mongoose
	│   ├── routes/         # Definición de endpoints REST y anotaciones OpenAPI
	│   └─── index.js       # Punto de entrada del servidor Express
	└── frontend/
	    ├── src/
	    │   ├── assets/     # Imagnes, logos de la web
	    │   ├── components/ # Componentes reutilizables
	    │   ├── context/    # Estado global (como AuthContext)
	    │   ├── routes/     # Rutas de la web
	    │   ├── sevices/    # Api Rest
	    │   ├── pages/      # Vistas principales (catálogo, perfil, admin, tickets)
	    │   ├── styles/     # Hojas de estilo CSS
	    │   └── App.jsx     # Rutas y estructura principal
	    └── package.json
        
## URLs
* **Frontend temporal:** `https://localhost:5173/`
* **Backend / API REST:** `https://3000/api`

## Características principales
* **Web pública:** inicio, información del proyecto, catálogo y detalles de producto.
* **Autenticación y roles:** registro de clientes, inicio/cierre de sesión y control de permisos en backend para **Cliente** y **Administrador**.
* **Módulo del negocio:** gestión de productos (tallas/stock), carrito y pedidos persistentes en MongoDB.
* **Sistema de tickets:** creación, consulta, respuestas con historial y cambio de estados/prioridades.

## Tecnologías y librerías externas

### Frontend
* **React** (interfaz de usuario basada en componentes y hooks).
* **React Router** (navegación entre vistas públicas, privadas y panel de administración).
* **Context API (`AuthContext`)** (gestión global de sesión y token JWT).
* **CSS3** (hojas de estilo modulares y diseño *responsive*).

### Backend y Base de Datos
* **Node.js** y **Express** (servidor y API REST).
* **MongoDB** y **Mongoose** (base de datos documental y modelado de esquemas/relaciones).
* **jsonwebtoken (`JWT`)** (autenticación basada en tokens).
* **bcryptjs** (cifrado de contraseñas mediante hash seguro).
* **dotenv** (gestión segura de variables de entorno).

## Modelo de datos en MongoDB
* **`usuarios`:** datos de cuenta (`username`, `email`, `password` hasheada, `rol`: `CLIENTE` | `ADMINISTRADOR`, fechas).
* **`productos`:** catálogo temático (`_id`, `nombre`, `precio`, `tallas` y `stock` por talla, categoría/descripción). Relacionado con los ítems de los pedidos.
* **`pedidos`:** referencia a `usuario` (cliente), array de `productos` (`producto`, `talla`, `cantidad`, `precioUnitario`), `total`, `estado` (`PENDIENTE`, `PAGADO`, `ENVIADO`, `CANCELADO`) y `createdAt`.
* **`tickets`:** `idTicket`, referencia al `cliente` creador, `agente` asignado (si aplica), `category`, `subject`, `status`, `priority`, historial de `messages` (autor/rol, texto y fecha) y marcas de tiempo.

## Base de datos: relaciones

		+-----------------------+          1 : N          +-----------------------+
	|        USUARIO        |------------------------>|        PEDIDO         |
	|-----------------------|  usuario (ObjectId ref) |-----------------------|
	| _id (ObjectId, PK)    |                         | _id (ObjectId, PK)    |
	| username (String, UQ) |                         | usuario (ObjectId)    |
	| email (String, UQ)    |                         | productos[] (Emb.)    |
	| password (String)     |                         |   ├─ producto (ID/Ref)|
	| rol (Enum)            |                         |   ├─ talla (String)   |
	| createdAt / updatedAt |                         |   ├─ cantidad (Number)|
	+-----------------------+                         |   └─ precioUnitario   |
			|         ^                               | total (Number)        |
			|         |                               | estado (Enum)         |
		1:N |         | N:1 (opcional)                | createdAt / updatedAt |
	(cliente)|        | (empleado)                    +-----------------------+
			v         |                                           |
	+-----------------------+                                     | N : M (vía array
	|        TICKET         |                                     | 	productos[])
	|-----------------------|                                     v
	| _id (ObjectId, PK)    |                         +-----------------------+
	| idTicket (String, UQ) |                         |       PRODUCTO        |
	| cliente (ObjectId)    |                         |-----------------------|
	| empleado (ObjectId?)  |                         | _id (Number/ObjectId) |
	| category (String)     |                         | nombre (String)       |
	| subject (String)      |                         | precio (Number)       |
	| status (Enum)         |                         | ...                   |
	| priority (Enum)       |                         +-----------------------+
	| messages[] (Emb.)     |
	|   ├─ senderRole (Str) |
	|   ├─ text (String)    |
	|   └─ createdAt (Date) |
	| createdAt / updatedAt |
	+-----------------------+

## Requisitos

    - Node.js instalado. Comprobación: 'node v-', 'npm -v'.
    - MongoDB instalado.

## Configuración

    Instalacion y arranque de React en el frontend del proyecto:
        npm install
    
    Arrancar el servidor de frontend:
        npm run dev
    
    Instalar dependencias en el backend del proyecto:
        npm install express mongoose dotenv jsonwebtoken
        npm install -D nodemon
    
    A rrancar el servidor de backend
        npx nodemon

# Credenciales ficticias de prueba

	{
		"username": "admin",
		"email": "admin@zapstep.com",
		"password": "admin123"
	}
		
	{
    	"username": "empleado_demo",
    	"email": "empleado@tienda.test",
    	"password": "Empleado1234!",
	}

	{ 
    	"username": "cliente_prueba",
    	"email": "cliente1@tienda.test",
    	"password": "Cliente1234!",
	}

## ID	Módulo / Funcionalidad	Precondiciones y Datos de Entrada	Pasos de Ejecución	Resultado Esperado	Resultado Obtenido

	CP-01	Autenticación y JWT (POST /api/user/login)	Usuario registrado en MongoDB.	
		1. Introducir credenciales de acceso.
		2. Pulsar Iniciar sesión.

		Respuesta 200 OK con token JWT y datos del usuario; sesión guardada en localStorage.
		Respuesta 200 OK con token JWT y acceso al panel de administración; sesión mantenida tras F5.

	CP-02	Control de acceso por rol (GET /api/user)
		Sesión iniciada con rol "CLIENTE" (cliente1@tienda.test) y token activo.
		1. Consultar GET /api/user con Authorization: Bearer <token_cliente>.
		El backend rechaza la petición por falta de permisos de administrador (400/403) sin exponer usuarios.
		Respuesta HTTP 400 con { "error": "Debes ser administrador." }.

	CP-03	Cambio de rol de usuario (PATCH /api/user/:id/rol)
		Sesión de "ADMINISTRADOR". Usuario cliente_prueba (rol: "CLIENTE") → nuevo rol "EMPLEADO".	
		1. Seleccionar "EMPLEADO" en la tarjeta del usuario.
		2. Pulsar Guardar rol y recargar (F5).

		Respuesta 200 OK y persistencia del rol "EMPLEADO" en MongoDB tras recargar.
		Respuesta 200 OK, aviso de actualización y rol persistido en MongoDB tras F5.

	CP-04	Eliminación de usuario (DELETE /api/user/eliminarUsuario)
		Sesión de "ADMINISTRADOR". Usuario temporal usuario_borrar y cuenta propia admin_demo.	
		1. Eliminar usuario_borrar confirmando el diálogo.
		2. Revisar el botón de eliminar en admin_demo.

		usuario_borrar se elimina (200 OK) de la vista y de MongoDB;
		la cuenta propia queda bloqueada (400 / botón deshabilitado).
		usuario_borrar eliminado con 200 OK y borrado de MongoDB; autoeliminación bloqueada.

	CP-05	Gestión de consultas / tickets (GET /api/tickets/, /agregarMensaje, /modificarTicket)
		Sesión de "ADMINISTRADOR" con tickets en MongoDB. Mensaje: "Hemos revisado tu consulta.", estado "RESUELTO", prioridad "ALTA".	
		1. Cargar Gestión de consultas en Admin.jsx.
		2. Responder al ticket y guardar cambios de estado/prioridad.

		GET /api/tickets/ devuelve 200 OK con los tickets (sin filtro vacío admin: "" ni error strictPopulate);
		mensaje y estado/prioridad quedan guardados en MongoDB.

	CP-06	Gestión de pedidos (POST /api/pedidos/actualizarEstado/:idPedido)
		Sesión de "ADMINISTRADOR". Pedido en "PENDIENTE" → nuevo estado "ENVIADO".	
		1. Seleccionar "ENVIADO" en el pedido.
		2. Pulsar Guardar estado y recargar (F5).

		Respuesta 200 OK, confirmación en pantalla y estado "ENVIADO" guardado en MongoDB.
		Respuesta 200 OK y estado "ENVIADO" persistido en pantalla y base de datos tras F5.