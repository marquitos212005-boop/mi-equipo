"use client";

import { useEffect, useState } from "react";
import { db } from "../../../../firebase";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  arrayUnion,
} from "firebase/firestore";
import { useParams } from "next/navigation";
import Link from "next/link";
import BackButton from "../../../components/BackButton";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


export default function EquipoPage() {
  const { id } = useParams();
  const [equipoNombre, setEquipoNombre] = useState("");
  const [jugadores, setJugadores] = useState<any[]>([]);
  const [urls, setUrls] = useState<{ [key: string]: string }>({});
  const [tab, setTab] = useState("calendario");
  const [newUrl, setNewUrl] = useState("");
  const [jornadas, setJornadas] = useState<any[]>([]);
  const [newJornada, setNewJornada] = useState({
    numero: "",
    local: "",
    visitante: "",
    resultado: "",
    escudoLocal: "",
    escudoVisitante: "",
  });


  // calcular totales globales del equipo
const getTotalesEquipo = () => {
  return {
    goles: jugadores.reduce((acc, j) => acc + (j.goles || 0), 0),
    asistencias: jugadores.reduce((acc, j) => acc + (j.asistencias || 0), 0),
    amarillas: jugadores.reduce((acc, j) => acc + (j.amarillas || 0), 0),
    rojas: jugadores.reduce((acc, j) => acc + (j.rojas || 0), 0),
  };
};
  
  // campos para añadir jugador
  const [newJugador, setNewJugador] = useState({
    numero: "",
    nombre: "",
    posicion: "",
  });

  // jugador en edición
  const [editingJugadorId, setEditingJugadorId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({
    numero: "",
    nombre: "",
    posicion: "",
  });

  // dominios permitidos
  const allowedDomains = [
    "rffm.es",
    "rfef.es",
    "futgal.es",
    "ffcv.es",
    "federacionaragonesa.com",
    "futbolaragon.com",
    "futbolasturiano.es",
    "futcan.es",
    "ffib.es",
    "futbolandaluz.es",
    "ffcm.es",
    "fcylf.es",
    "futbolcatala.cat",
    "federacionriojana.org",
    "futbolnavarra.es",
    "futbolvasco.com",
    "murciadeportiva.es",
    "ffrm.es",
    "futbolcantabria.com",
    "futbolmelilla.es",
    "futbolceutense.com",
    "extremaduraesdeporte.com",
    "fexfutbol.com",
  ];

  // cargar datos equipo y jugadores
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      const equipoRef = doc(db, "equipos", id as string);
      const equipoSnap = await getDoc(equipoRef);
      if (equipoSnap.exists()) {
        setEquipoNombre(equipoSnap.data().nombre || "Equipo sin nombre");
        setUrls(equipoSnap.data().urls || {});
      }

      const querySnapshot = await getDocs(
        collection(db, "equipos", id as string, "jugadores")
      );
      const jugadoresData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setJugadores(jugadoresData);
    };

    fetchData();
  }, [id]);

  // ranking
  const getRanking = (campo: string) => {
    return [...jugadores]
      .sort((a, b) => (b[campo] || 0) - (a[campo] || 0))
      .map((j, index) => ({
        puesto: index + 1,
        nombre: j.nombre,
        numero: j.numero,
        valor: j[campo] || 0,
      }));
  };

  // exportar ranking a PDF
  const exportPDF = () => {
    const docPdf = new jsPDF();
    docPdf.text(`Rankings - ${equipoNombre}`, 14, 16);

    ["goles", "asistencias", "minutos", "amarillas", "rojas"].forEach(
      (campo, idx) => {
        autoTable(docPdf, {
          head: [["#", "Jugador", "Nº", campo]],
          body: getRanking(campo).map((j) => [
            j.puesto,
            j.nombre,
            j.numero,
            j.valor,
          ]),
          startY: 30 + idx * 50,
        });
      }
    );

    docPdf.save(`rankings_${equipoNombre}.pdf`);
  };

  // añadir jugador
  const handleAddJugador = async () => {
    if (!id || !newJugador.nombre || !newJugador.numero || !newJugador.posicion)
      return;

    const jugadoresRef = collection(db, "equipos", id as string, "jugadores");
    const newDoc = await addDoc(jugadoresRef, {
      ...newJugador,
      goles: 0,
      asistencias: 0,
      minutos: 0,
      amarillas: 0,
      rojas: 0,
    });

    setJugadores([...jugadores, { id: newDoc.id, ...newJugador }]);
    setNewJugador({ numero: "", nombre: "", posicion: "" });
  };

// Añadir jornada
const handleAddJornada = async () => {
  if (!id) return; // por seguridad, si no hay id no hace nada

  const equipoRef = doc(db, "equipos", id as string); // 👈 forzamos a string
  await updateDoc(equipoRef, {
    jornadas: arrayUnion(newJornada),
  });

  setJornadas([...jornadas, newJornada]); // actualizar estado local
  setNewJornada({
    numero: "",
    local: "",
    visitante: "",
    resultado: "",
    escudoLocal: "",
    escudoVisitante: "",
  });
};


  // editar jugador
  const handleEditJugador = (jugador: any) => {
    setEditingJugadorId(jugador.id);
    setEditValues({
      numero: jugador.numero,
      nombre: jugador.nombre,
      posicion: jugador.posicion,
    });
  };

  const handleSaveEditJugador = async (jugadorId: string) => {
    if (!id) return;

    const jugadorRef = doc(db, "equipos", id as string, "jugadores", jugadorId);
    await updateDoc(jugadorRef, editValues);

    setJugadores(
      jugadores.map((j) =>
        j.id === jugadorId ? { ...j, ...editValues } : j
      )
    );

    setEditingJugadorId(null);
  };

  // eliminar jugador
  const handleDeleteJugador = async (jugadorId: string) => {
    if (!id) return;
    const jugadorRef = doc(db, "equipos", id as string, "jugadores", jugadorId);
    await deleteDoc(jugadorRef);
    setJugadores(jugadores.filter((j) => j.id !== jugadorId));
  };

  // añadir URL
  const handleAddUrl = async (tipo: string) => {
    if (!id || !newUrl) return;

    try {
      const urlObj = new URL(newUrl);
      if (!allowedDomains.some((d) => urlObj.hostname.includes(d))) {
        alert("Dominio no permitido");
        return;
      }

      const equipoRef = doc(db, "equipos", id as string);
      const newUrls = { ...urls, [tipo]: newUrl };
      await updateDoc(equipoRef, { urls: newUrls });
      setUrls(newUrls);
      setNewUrl("");
    } catch {
      alert("URL inválida");
    }
  };

  // eliminar URL
  const handleDeleteUrl = async (tipo: string) => {
    if (!id) return;
    const equipoRef = doc(db, "equipos", id as string);
    const newUrls = { ...urls };
    delete newUrls[tipo];
    await updateDoc(equipoRef, { urls: newUrls });
    setUrls(newUrls);
  };

return (
  <div className="p-6">
    <BackButton />

    <h1 className="text-3xl font-bold mb-6 text-center text-blue-700">
      {equipoNombre}
    </h1>

    {/* barra de pestañas */}
    <div className="flex space-x-4 border-b mb-6">
      {["temporada", "calendario", "resultados", "clasificacion", "jugadores", "rankings"].map(
        (t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-2 ${
              tab === t
                ? "border-b-2 border-blue-600 font-semibold"
                : "text-gray-500"
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        )
      )}
    </div>

    {/* TEMPORADA */}
    {tab === "temporada" && (
      <div>
        <h2 className="text-xl font-semibold mb-4">Temporada</h2>

        {/* formulario añadir jornada */}
        <div className="mb-6 flex space-x-2">
          <input
            type="text"
            placeholder="Nº Jornada"
            value={newJornada.numero}
            onChange={(e) => setNewJornada({ ...newJornada, numero: e.target.value })}
            className="border px-2 py-1 rounded w-20"
          />
          <input
            type="text"
            placeholder="Local"
            value={newJornada.local}
            onChange={(e) => setNewJornada({ ...newJornada, local: e.target.value })}
            className="border px-2 py-1 rounded flex-1"
          />
          <input
            type="text"
            placeholder="Visitante"
            value={newJornada.visitante}
            onChange={(e) => setNewJornada({ ...newJornada, visitante: e.target.value })}
            className="border px-2 py-1 rounded flex-1"
          />
          <input
            type="text"
            placeholder="Resultado"
            value={newJornada.resultado}
            onChange={(e) => setNewJornada({ ...newJornada, resultado: e.target.value })}
            className="border px-2 py-1 rounded w-24"
          />
          <button
            onClick={handleAddJornada}
            className="bg-green-600 text-white px-4 py-1 rounded-lg hover:bg-green-700"
          >
            Añadir
          </button>
        </div>

        {/* listado jornadas */}
        <ul className="space-y-3">
          {jornadas.map((j, index) => (
            <li
              key={index}
              className="bg-white p-3 rounded-lg shadow flex justify-between"
            >
              <span>
                <strong>Jornada {j.numero}</strong> - {j.local} vs {j.visitante} ({j.resultado})
              </span>
            </li>
          ))}
        </ul>
      </div>
    )}

    {/* CALENDARIO, RESULTADOS, CLASIFICACION */}
    {["calendario", "resultados", "clasificacion"].includes(tab) && (
      <div>
        {urls[tab] ? (
          urls[tab].includes("rffm.es") ? (
            <iframe
              src={urls[tab]}
              className="w-full h-[600px] border rounded-xl"
            />
          ) : (
            <a
              href={urls[tab]}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700"
            >
              Acceder a la página
            </a>
          )
        ) : (
          <p className="text-gray-500">No se ha añadido URL.</p>
        )}

        {/* input añadir URL */}
        <div className="mt-4 flex space-x-2">
          <input
            type="text"
            placeholder="Añadir URL"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="border px-3 py-2 rounded w-full"
          />
          <button
            onClick={() => handleAddUrl(tab)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700"
          >
            Añadir
          </button>
          {urls[tab] && (
            <button
              onClick={() => handleDeleteUrl(tab)}
              className="bg-red-600 text-white px-4 py-2 rounded-lg shadow hover:bg-red-700"
            >
              ➖
            </button>
          )}
        </div>
      </div>
    )}

    {/* JUGADORES */}
    {tab === "jugadores" && (
      <div>
        <h2 className="text-xl font-semibold mb-4">Jugadores</h2>

        {/* formulario añadir jugador */}
        <div className="mb-6 flex space-x-2">
          <input
            type="text"
            placeholder="Nº"
            value={newJugador.numero}
            onChange={(e) =>
              setNewJugador({ ...newJugador, numero: e.target.value })
            }
            className="border px-2 py-1 rounded w-16"
          />
          <input
            type="text"
            placeholder="Nombre"
            value={newJugador.nombre}
            onChange={(e) =>
              setNewJugador({ ...newJugador, nombre: e.target.value })
            }
            className="border px-2 py-1 rounded flex-1"
          />
          <input
            type="text"
            placeholder="Posición"
            value={newJugador.posicion}
            onChange={(e) =>
              setNewJugador({ ...newJugador, posicion: e.target.value })
            }
            className="border px-2 py-1 rounded w-32"
          />
          <button
            onClick={handleAddJugador}
            className="bg-green-600 text-white px-4 py-1 rounded-lg hover:bg-green-700"
          >
            Añadir
          </button>
        </div>

        <ul className="space-y-3">
          {jugadores.map((j) => (
            <li
              key={j.id}
              className="flex justify-between items-center bg-white p-3 rounded-lg shadow"
            >
              {editingJugadorId === j.id ? (
                <div className="flex space-x-2 flex-1">
                  <input
                    type="text"
                    value={editValues.numero}
                    onChange={(e) =>
                      setEditValues({ ...editValues, numero: e.target.value })
                    }
                    className="border px-2 py-1 rounded w-16"
                  />
                  <input
                    type="text"
                    value={editValues.nombre}
                    onChange={(e) =>
                      setEditValues({ ...editValues, nombre: e.target.value })
                    }
                    className="border px-2 py-1 rounded flex-1"
                  />
                  <input
                    type="text"
                    value={editValues.posicion}
                    onChange={(e) =>
                      setEditValues({
                        ...editValues,
                        posicion: e.target.value,
                      })
                    }
                    className="border px-2 py-1 rounded w-32"
                  />
                </div>
              ) : (
                <span>
                  <strong>{j.numero}</strong> - {j.nombre} ({j.posicion})
                </span>
              )}

              <div className="flex space-x-2">
                {editingJugadorId === j.id ? (
                  <button
                    onClick={() => handleSaveEditJugador(j.id)}
                    className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600"
                  >
                    Guardar
                  </button>
                ) : (
                  <button
                    onClick={() => handleEditJugador(j)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600"
                  >
                    Editar
                  </button>
                )}

                <Link
                  href={`/equipos/${id}/jugadores/${j.id}`}
                  className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600"
                >
                  Estadísticas
                </Link>

                <button
                  onClick={() => handleDeleteJugador(j.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600"
                >
                  ➖
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )}

    {/* RANKINGS */}
    {tab === "rankings" && (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Rankings</h2>
          <button
            onClick={exportPDF}
            className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700"
          >
            Descargar PDF
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {["goles", "asistencias", "minutos", "amarillas", "rojas"].map(
            (campo) => (
              <div key={campo} className="bg-white p-4 rounded-xl shadow">
                <h3 className="text-lg font-semibold mb-3 capitalize">
                  Ranking de {campo}
                </h3>
                <ul className="space-y-2">
                  {getRanking(campo).map((jugador) => (
                    <li
                      key={jugador.nombre}
                      className="flex justify-between border-b pb-1"
                    >
                      <span>
                        <strong>#{jugador.puesto}</strong> {jugador.nombre} (Nº{" "}
                        {jugador.numero})
                      </span>
                      <span className="font-bold">{jugador.valor}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}
        </div>
      </div>
    )}
  </div>
)}