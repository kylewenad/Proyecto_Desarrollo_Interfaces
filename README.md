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
(Usuarios de ejemplo creados previamente en la base de datos para pruebas y defensa; no se usan contraseñas compartidas ni datos sensibles reales).

	Cliente: cliente.demo@ejemplo.test / ClienteDemo#2026
	Administrador: admin.demo@ejemplo.test / AdminDemo#2026


## Prueba / Escenario	Pasos resumidos	Resultado esperado	Resultado obtenido

	01	Registro de cliente	Registrar un usuario nuevo desde el formulario público
	    Se crea el usuario con contraseña hasheada y rol CLIENTE	
	    OK — Usuario creado con rol CLIENTE
	
	02	Apertura y consulta de ticket	Iniciar sesión como cliente, crear un ticket y recargar la lista
	    El ticket se guarda con estado inicial ABIERTO y aparece en sus tickets
	    OK — Ticket persistido y visible
	
	03	Respuesta y cambio de estado (ADMINISTRADOR)
	    Entrar como Administrador, responder el ticket y cambiar estado/prioridad
	    Se guarda la respuesta con autor/fecha y el cliente ve el historial actualizado
	    OK — Historial y estado actualizados
		
	04	Acceso denegado a ticket ajeno
	    Con sesión de Cliente A, intentar consultar o modificar un ticket de Cliente B
	    El backend deniega la operación (403 / 401)	OK — Acceso bloqueado por el servidor
		
	05	Acceso denegado a rutas de administración
	    Con sesión de Cliente, intentar acceder al panel o endpoints de administrador
	    El backend rechaza la petición por falta de permisos	OK — Petición rechazada (403)
		
	06	CRUD temático y diseño responsive
	    Crear, editar y eliminar/desactivar un producto;
	    probar filtros en vista móvil
	    Los cambios persisten en MongoDB y la interfaz se adapta sin cortes	
	    OK — CRUD y responsive verificados
