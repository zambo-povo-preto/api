import { listUsersController } from "@/controllers/users/listUsersController";
import { registerController } from "@/controllers/users/registerController";
import { authMiddleware } from "@/middlewares/authMiddleware";
import { Hono } from "hono";

const app = new Hono();

app.get("/", authMiddleware, listUsersController);
app.post("/", authMiddleware, registerController);

export { app as userRouter };
