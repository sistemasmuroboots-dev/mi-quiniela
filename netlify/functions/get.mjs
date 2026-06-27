import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const store = getStore("quiniela");

  try {
    const data = await store.get("state", { type: "json" });
    return Response.json(data || { exists: false });
  } catch (e) {
    return Response.json({ exists: false });
  }
};

export const config = { path: "/api/get" };
