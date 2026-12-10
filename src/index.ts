import { Hono } from "hono";
import { ZodError } from "zod";
import { cors } from "hono/cors";
import { authRouter } from "./routers/authRouter";
import { categoryRouter } from "./routers/categoryRouter";
import { transparencyRouter } from "./routers/transparencyRouter";
import { userRouter } from "./routers/userRouter";
import { collaboratorRouter } from "./routers/collaboratorRouter";
import { galleryRouter } from "./routers/galleryRouter";

const app = new Hono();

// Erros de validação (zod) devolvem 400 em vez de 500 com stack trace
app.onError((err, c) => {
  if (err instanceof ZodError) {
    return c.json({ message: err.issues[0]?.message ?? "Dados inválidos" }, 400);
  }
  console.error(err);
  return c.json({ message: "Erro interno" }, 500);
});

app.use(
  "*",
  cors({
    origin: (origin, c) => {
      const allowedOrigins = [
        c.env.SITE_BASE_URL,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
      ];
      const isAllowed = allowedOrigins.includes(origin ?? "");
      return isAllowed ? origin : null;
    },
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["Content-Length", "Content-Disposition"],
    credentials: true,
  }),
);

app.get("/health", (c) => c.text("Hello World!"));

app.route("/auth", authRouter);
app.route("/users", userRouter);
app.route("/transparency", transparencyRouter);
app.route("/categories", categoryRouter);
app.route("/collaborators", collaboratorRouter);
app.route("/gallery", galleryRouter);

export default app;
