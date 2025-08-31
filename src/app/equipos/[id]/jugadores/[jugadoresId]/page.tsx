"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { db } from "../../../../../../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import BackButton from "../../../../../components/BackButton";
import { FaFutbol, FaHandsHelping, FaClock, FaSquare, FaStop } from "react-icons/fa";

export default function JugadorPage() {
  const { id, jugadoresId } = useParams(); // equipoId y jugadorId
  const [jugador, setJugador] = useState<any>(null);
  const [stats, setStats] = useState({
    goles: 0,
    asistencias: 0,
    minutos: 0,
    amarillas: 0,
    rojas: 0,
  });

  // Cargar datos del jugador
  useEffect(() => {
    const fetchJugador = async () => {
      const docRef = doc(db, "equipos", id as string, "jugadores", jugadoresId as string);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setJugador(docSnap.data());
        setStats({
          goles: docSnap.data().goles || 0,
          asistencias: docSnap.data().asistencias || 0,
          minutos: docSnap.data().minutos || 0,
          amarillas: docSnap.data().amarillas || 0,
          rojas: docSnap.data().rojas || 0,
        });
      }
    };

    fetchJugador();
  }, [id, jugadoresId]);

  // Guardar cambios
  const handleSave = async () => {
    const docRef = doc(db, "equipos", id as string, "jugadores", jugadoresId as string);
    await updateDoc(docRef, stats);
    alert("✅ Estadísticas guardadas");
  };

  const handleChange = (field: string, value: number) => {
    setStats({ ...stats, [field]: value });
  };

  if (!jugador) return <p className="p-6">Cargando...</p>;

  return (
    <div className="p-6">
      <BackButton />

      <h1 className="text-2xl font-bold mb-6">
        {jugador.nombre} #{jugador.numero} - {jugador.posicion}
      </h1>

      <div className="grid gap-4 max-w-lg">
        {/* Goles */}
        <div className="flex justify-between items-center bg-green-100 p-4 rounded-xl shadow">
          <div className="flex items-center gap-2">
            <FaFutbol className="text-green-600" />
            <span className="font-semibold">Goles</span>
          </div>
          <input
            type="number"
            value={stats.goles}
            onChange={(e) => handleChange("goles", parseInt(e.target.value) || 0)}
            className="border p-2 w-20 rounded text-center"
          />
        </div>

        {/* Asistencias */}
        <div className="flex justify-between items-center bg-blue-100 p-4 rounded-xl shadow">
          <div className="flex items-center gap-2">
            <FaHandsHelping className="text-blue-600" />
            <span className="font-semibold">Asistencias</span>
          </div>
          <input
            type="number"
            value={stats.asistencias}
            onChange={(e) => handleChange("asistencias", parseInt(e.target.value) || 0)}
            className="border p-2 w-20 rounded text-center"
          />
        </div>

        {/* Minutos */}
        <div className="flex justify-between items-center bg-gray-100 p-4 rounded-xl shadow">
          <div className="flex items-center gap-2">
            <FaClock className="text-gray-700" />
            <span className="font-semibold">Minutos</span>
          </div>
          <input
            type="number"
            value={stats.minutos}
            onChange={(e) => handleChange("minutos", parseInt(e.target.value) || 0)}
            className="border p-2 w-20 rounded text-center"
          />
        </div>

        {/* Amarillas */}
        <div className="flex justify-between items-center bg-yellow-100 p-4 rounded-xl shadow">
          <div className="flex items-center gap-2">
            <FaSquare className="text-yellow-500" />
            <span className="font-semibold">Amarillas</span>
          </div>
          <input
            type="number"
            value={stats.amarillas}
            onChange={(e) => handleChange("amarillas", parseInt(e.target.value) || 0)}
            className="border p-2 w-20 rounded text-center"
          />
        </div>

        {/* Rojas */}
        <div className="flex justify-between items-center bg-red-100 p-4 rounded-xl shadow">
          <div className="flex items-center gap-2">
            <FaStop className="text-red-600" />
            <span className="font-semibold">Rojas</span>
          </div>
          <input
            type="number"
            value={stats.rojas}
            onChange={(e) => handleChange("rojas", parseInt(e.target.value) || 0)}
            className="border p-2 w-20 rounded text-center"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        className="mt-6 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 w-full"
      >
        Guardar estadísticas
      </button>
    </div>
  );
}
