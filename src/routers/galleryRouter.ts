import { Hono } from "hono";
import { createGalleryController } from "@/controllers/gallery/createGalleryController";
import { listGalleryController } from "@/controllers/gallery/listGalleryController";
import { updateGalleryController } from "@/controllers/gallery/updateGalleryController";
import { deleteGalleryController } from "@/controllers/gallery/deleteGalleryController";
import { authMiddleware } from "@/middlewares/authMiddleware";

const galleryRouter = new Hono();

galleryRouter.get("/", listGalleryController);
galleryRouter.post("/", authMiddleware, createGalleryController);
galleryRouter.patch("/:id", authMiddleware, updateGalleryController);
galleryRouter.delete("/:id", authMiddleware, deleteGalleryController);

export { galleryRouter };
