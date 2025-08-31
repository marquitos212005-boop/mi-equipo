"use client";

import { useState, useEffect } from "react";
import { db } from "../../../firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
} from "firebase/firestore";
import Link from "next/link";

export default function EquiposPage() {
  const [nombre, setNombre] = useState("");
  const [equipos, setEquipos] = useState<any[]>([]);
  const [editandoId, setEditandoId] = useState<string | null>(null);

  // 🔥 Escucha en tiempo real
  useEffect(() => {
    const equiposRef = collection(db, "equipos");

    const unsubscribe = onSnapshot(equiposRef, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setEquipos(data);
    });

    return () => unsubscribe();
  }, []);

  // ➕ Añadir equipo
  const agregarEquipo = async () => {
    if (!nombre) return;
    await addDoc(collection(db, "equipos"), { nombre });
    setNombre("");
  };

  // ❌ Eliminar equipo
  const eliminarEquipo = async (equipoId: string) => {
    await deleteDoc(doc(db, "equipos", equipoId));
  };

  // ✏️ Guardar edición
  const guardarEdicion = async (equipoId: string) => {
    const equipoRef = doc(db, "equipos", equipoId);
    await updateDoc(equipoRef, { nombre });
    setEditandoId(null);
    setNombre("");
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Equipos</h1>

      {/* Formulario */}
      <div className="mb-6 flex gap-2">
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nombre del equipo"
          className="border p-2 rounded w-2/3"
        />
        {editandoId ? (
          <button
            onClick={() => guardarEdicion(editandoId)}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            Guardar
          </button>
        ) : (
          <button
            onClick={agregarEquipo}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Añadir
          </button>
        )}
      </div>

      {/* Lista de equipos */}
      <ul className="space-y-2">
        {equipos.map((equipo) => (
          <li
            key={equipo.id}
            className="flex justify-between items-center border p-3 rounded"
          >
            <Link href={`/equipos/${equipo.id}`} className="flex-1">
              {equipo.nombre}
            </Link>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditandoId(equipo.id);
                  setNombre(equipo.nombre);
                }}
                className="bg-yellow-500 text-white px-3 py-1 rounded"
              >
                Editar
              </button>
              <button
                onClick={() => eliminarEquipo(equipo.id)}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
