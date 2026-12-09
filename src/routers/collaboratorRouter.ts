import { Hono } from "hono";
import { createCollaboratorController } from "../controllers/collaborators/createCollaboratorController";
import { listCollaboratorsController } from "@/controllers/collaborators/listCollaboratorsController";
import { updateCollaboratorController } from "@/controllers/collaborators/updateCollaboratorController";
import { deleteCollaboratorController } from "@/controllers/collaborators/deleteCollaboratorController";
import { authMiddleware } from "@/middlewares/authMiddleware";

const collaboratorRouter = new Hono();

collaboratorRouter.get("/", listCollaboratorsController);
collaboratorRouter.post("/", authMiddleware, createCollaboratorController);
collaboratorRouter.patch("/:id", authMiddleware, updateCollaboratorController);
collaboratorRouter.delete("/:id", authMiddleware, deleteCollaboratorController);

export { collaboratorRouter };
