// Leaflet (BSD-2) para o componente Mapa. Só entra na página quando o app usa um mapa.
import L from "leaflet";
import css from "leaflet/dist/leaflet.css";

const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);
(globalThis as any).L = L;
