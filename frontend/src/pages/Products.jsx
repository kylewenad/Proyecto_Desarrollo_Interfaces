import '../styles/products.css'
import { useEffect, useState } from "react";
import { useAuth} from "../context/AuthContext";
import { ENDPOINTS } from "../services/enpoints"

import businessClassic from '../assets/buissnescls.jpg'
import runningMax from '../assets/running_max.jpg'
import casualStreet from '../assets/casual_st.jpg'
import sportsRunner from '../assets/sp.jpg'
import botaTrenk from '../assets/bota_trenk.jpg'
import SneakerWhite from '../assets/snw.jpg'
import UrbanLeather from '../assets/urle.jpg'
import MocasinPr from '../assets/moca.jpg'
import UrbanAdventure from '../assets/avu.jpg'
import ClassicBrown from '../assets/brcl.jpg'
import EleganceH from '../assets/eleganceHeels.jpg'
import CasualC from '../assets/casualConfort.jpg'
import SportsW from '../assets/SportsWomanPro.webp'
import BotaF from '../assets/botaFash.avif'
import sanSummer from '../assets/summer.jpg'
import snw from '../assets/sn.avif'
import clblack from '../assets/clb.jpg'
import offmu from '../assets/offm.jpg'
import runkblue from '../assets/rnb.jpg'
import rrosa from '../assets/rr.jpg'
import urbanG from '../assets/rosa.jpg'
import botak from '../assets/botak.avif'
import sank from '../assets/sank.jpg'
import sk from '../assets/sk2.jpg'
import snju from '../assets/snju.avif'

const IMAGENES_POR_ID = {
  1: runkblue,
  2: rrosa,
  3: snju,
  4: sk,
  5: botak,
  6: sank,
  7: urbanG,
  8: EleganceH,
  9: CasualC,
  10: SportsW,
  11: BotaF,
  12: sanSummer,
  13: snw,
  14: clblack,
  15: offmu,
  16: runningMax,
  17: businessClassic,
  18: casualStreet,
  19: sportsRunner,
  20: botaTrenk,
  21: SneakerWhite,
  22: UrbanLeather,
  23: MocasinPr,
  24: UrbanAdventure,
  25: ClassicBrown,
};

export default function Products(){

    const [productos, setProductos] = useState([]);
    const [tallasSeleccionadas, setTallasSeleccionadas] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
    const cargarProductos = async () => {
      try {
        const res = await fetch(ENDPOINTS.productos.list);
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.error || "No se pudieron cargar los productos.");
        }

        const lista = Array.isArray(data)
          ? data
          : data.datos || data.resultados || [];

        setProductos(lista);

        // Preseleccionar la primera talla con stock disponible de cada producto
        const iniciales = {};
        lista.forEach((prod) => {
          const id = prod._id ?? prod.id;
          const disponibles = (prod.stock || []).filter((s) => s.cantidad > 0);
          if (disponibles.length > 0) {
            iniciales[id] = disponibles[0].talla;
          }
        });
        setTallasSeleccionadas(iniciales);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    cargarProductos();
  }, []);

  const agregarAlCarrito = (producto) => {
    const prodId = Number(producto._id ?? producto.id);
    const tallaElegida = Number(tallasSeleccionadas[prodId]);

    if (!tallaElegida) {
      alert("Selecciona una talla disponible.");
      return;
    }

    const carritoActual = JSON.parse(localStorage.getItem("carrito")) || [];

    const indiceExistente = carritoActual.findIndex(
      (item) =>
        Number(item.id ?? item._id) === prodId &&
        Number(item.talla) === tallaElegida
    );

    let nuevoCarrito;
    if (indiceExistente !== -1) {
      nuevoCarrito = carritoActual.map((item, idx) =>
        idx === indiceExistente
          ? { ...item, cantidad: (item.cantidad || 1) + 1 }
          : item
      );
    } else {
      nuevoCarrito = [
        ...carritoActual,
        {
          id: prodId,
          nombre: producto.nombre,
          precio: Number(producto.precio),
          imagen: producto.imagen || IMAGENES_POR_ID[prodId] || "",
          talla: tallaElegida,
          cantidad: 1,
        },
      ];
    }

    localStorage.setItem("carrito", JSON.stringify(nuevoCarrito));
    alert("¡Producto añadido al carrito!");
  };

  const renderGridCategoria = (listaCategoria) => (
    <div className="grid-productos">
      {listaCategoria.map((producto) => {
        const prodId = Number(producto._id ?? producto.id);
        const tallasDisponibles = (producto.stock || []).filter(
          (s) => s.cantidad > 0
        );
        const imagenSrc = producto.imagen || IMAGENES_POR_ID[prodId] || "";

        return (
          <div className="producto" key={prodId}>
            <img src={imagenSrc} alt={producto.nombre} />
            <h3>{producto.nombre}</h3>
            <p>{Number(producto.precio).toFixed(2).replace(".", ",")}€</p>

            {tallasDisponibles.length > 0 ? (
              <>
                <select
                  value={tallasSeleccionadas[prodId] || ""}
                  onChange={(e) =>
                    setTallasSeleccionadas((prev) => ({
                      ...prev,
                      [prodId]: Number(e.target.value),
                    }))
                  }
                >
                  {tallasDisponibles.map((s) => (
                    <option key={s.talla} value={s.talla}>
                      Talla {s.talla} ({s.cantidad} disp.)
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => agregarAlCarrito(producto)}
                >
                  Añadir al carrito
                </button>
              </>
            ) : (
              <button type="button" disabled>
                Agotado
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

  if (loading) {
    return (
      <section className="todosproductos">
        <h2>Cargando productos...</h2>
      </section>
    );
  }

  if (error) {
    return (
      <section className="todosproductos">
        <p>{error}</p>
      </section>
    );
  }

  const hombre = productos.filter(
    (p) => (p.categoria || "").toUpperCase() === "HOMBRE"
  );
  const mujer = productos.filter(
    (p) => (p.categoria || "").toUpperCase() === "MUJER"
  );
  const infantil = productos.filter(
    (p) => (p.categoria || "").toUpperCase() === "INFANTIL"
  );


    return(
        <>
        
            <section className="todosproductos">

                <h2>Todos los productos:</h2>

                <div id="hombre" className="banner-categoria hombre">
        <h2>ZAPATOS HOMBRE</h2>
        <p>Elegancia, comodidad y rendimiento para cualquier ocasión.</p>
      </div>
      {renderGridCategoria(hombre)}

      <div id="mujer" className="banner-categoria mujer">
        <h2>ZAPATOS MUJER</h2>
        <p>Diseños modernos que combinan estilo y confort.</p>
      </div>
      {renderGridCategoria(mujer)}

      <div id="infantil" className="banner-categoria infantil">
        <h2>ZAPATOS INFANTILES</h2>
        <p>Calzado resistente, cómodo y pensado para los más pequeños.</p>
      </div>
      {renderGridCategoria(infantil)}


   
                

            </section>
            
        </>
    )
}
