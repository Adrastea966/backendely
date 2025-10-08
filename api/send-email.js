import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY); // api key agregada a vercel

export default async function handler(req, res) {
  // Configurar CORS
  const allowed = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);
  const origin = req.headers.origin || "";

  if (allowed.length === 0) {
    res.setHeader("Access-Control-Allow-Origin", "*"); // desarrollo
  } else if (allowed.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { nombre, email, mensaje } = req.body || {};
  if (!nombre || !email || !mensaje) {
    return res.status(400).json({ error: "Faltan campos" });
  }

  try {
    const result = await resend.emails.send({
      from: "Formulario Web <noreply@elydevelopsit.com>",
      to: ["contacto@elydevelopsit.com"],
      subject: `Nuevo mensaje de ${nombre}`,
      html: `
        <h2>Nuevo mensaje desde tu web</h2>
        <p><strong>Nombre:</strong> ${nombre}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Mensaje:</strong></p>
        <p>${mensaje}</p>
      `,
    });

    return res.status(200).json({ success: true, result });
  } catch (err) {
    console.error("Error envío Resend:", err);
    return res.status(500).json({ error: "Error enviando el correo" });
  }
}
