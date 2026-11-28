import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/contact.css";

export default function Contact() {
  const { user, token } = useAuth();

  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");

  const [loading, setLoading] = useState(false);
  const [mensajeExito, setMensajeExito] = useState("");
  const [error, setError] = useState("");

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
      const res = await fetch("/api/tickets/crearTicket", {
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
      
      const rawText = await res.text();
      console.log("STATUS:", res.status, "BODY:", rawText);
      const data1 = rawText ? JSON.parse(rawText) : {};

    if (!res.ok) {
      throw new Error(data1.error || data1.mensaje || `Error HTTP ${res.status}`);
    }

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
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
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

          <p>
            <strong>Email:</strong> contacto@zapstep.com
          </p>

          <p>
            <strong>Teléfono:</strong> +34 600 123 456
          </p>

          <p>
            <strong>Dirección:</strong> Madrid, España
          </p>

          <p>
            <strong>Horario:</strong> Lunes a Viernes, 09:00 - 18:00
          </p>
        </div>
      </div>
    </div>
  );
}