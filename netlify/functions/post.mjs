import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const store = getStore("quiniela");

  try {
    const body = await req.json();

    // Si es setup (admin guardando quiniela)
    if (body.action === "setup") {
      const { name, participants, prizes, adminPassword } = body;
      if (!name || !participants?.length || !prizes?.length) {
        return Response.json({ ok: false, error: "Datos incompletos" }, { status: 400 });
      }
      if (prizes.length < participants.length) {
        return Response.json({ ok: false, error: "Necesitas al menos tantos premios como participantes" }, { status: 400 });
      }

      const state = {
        exists: true,
        name,
        participants,
        prizes,
        adminPassword: adminPassword || "",
        assignments: {},
        createdAt: Date.now(),
      };
      await store.setJSON("state", state);
      return Response.json({ ok: true });
    }

    // PRE-SORTEO: el frontend pide qué premio le toca ANTES de animar
    // Devuelve { prize, prizeIndex } sobre la lista de disponibles
    if (body.action === "prespin") {
      const { player } = body;
      if (!player) return Response.json({ ok: false, error: "Falta el nombre" }, { status: 400 });

      const state = await store.get("state", { type: "json" });
      if (!state?.exists) return Response.json({ ok: false, error: "Quiniela no encontrada" }, { status: 404 });
      if (!state.participants.includes(player)) return Response.json({ ok: false, error: "Jugador no encontrado" }, { status: 404 });

      // Si ya giró, devolver su premio con prizeIndex -1 (señal de "ya asignado")
      if (state.assignments[player]) {
        return Response.json({ ok: true, alreadySpun: true, prize: state.assignments[player] });
      }

      // Calcular disponibles y elegir al azar en el servidor
      const taken = new Set(Object.values(state.assignments));
      const available = state.prizes.filter(p => !taken.has(p));
      if (!available.length) return Response.json({ ok: false, error: "No quedan premios" }, { status: 400 });

      const prizeIndex = Math.floor(Math.random() * available.length);
      const prize = available[prizeIndex];

      // Guardar de inmediato para evitar race conditions
      state.assignments[player] = prize;
      await store.setJSON("state", state);

      // Devolver el prize Y el índice dentro de `available` para que la ruleta caiga ahí
      return Response.json({ ok: true, prize, prizeIndex, available, alreadySpun: false });
    }

    // SPIN legacy (ya no se usa, mantenido por compatibilidad)
    if (body.action === "spin") {
      const { player } = body;
      if (!player) return Response.json({ ok: false, error: "Falta el nombre" }, { status: 400 });

      const state = await store.get("state", { type: "json" });
      if (!state?.exists) return Response.json({ ok: false, error: "Quiniela no encontrada" }, { status: 404 });
      if (!state.participants.includes(player)) return Response.json({ ok: false, error: "Jugador no encontrado" }, { status: 404 });
      if (state.assignments[player]) return Response.json({ ok: true, alreadySpun: true, prize: state.assignments[player] });

      const taken = new Set(Object.values(state.assignments));
      const available = state.prizes.filter(p => !taken.has(p));
      if (!available.length) return Response.json({ ok: false, error: "No quedan premios" }, { status: 400 });

      const prizeIndex = Math.floor(Math.random() * available.length);
      const prize = available[prizeIndex];
      state.assignments[player] = prize;
      await store.setJSON("state", state);

      return Response.json({ ok: true, prize, prizeIndex, available, alreadySpun: false });
    }

    // Reset (admin)
    if (body.action === "reset") {
      const state = await store.get("state", { type: "json" });
      if (!state?.exists) return Response.json({ ok: false, error: "No hay quiniela" }, { status: 404 });
      if (body.adminPassword !== state.adminPassword) {
        return Response.json({ ok: false, error: "Contraseña incorrecta" }, { status: 403 });
      }
      state.assignments = {};
      await store.setJSON("state", state);
      return Response.json({ ok: true });
    }

    return Response.json({ ok: false, error: "Acción desconocida" }, { status: 400 });

  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, error: "Error interno" }, { status: 500 });
  }
};

export const config = { path: "/api/post" };
