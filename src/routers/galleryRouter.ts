import { Hono } from "hono";
import { createGalleryController } from "@/controllers/gallery/createGalleryController";
import { listGalleryController } from "@/controllers/gallery/listGalleryController";
import { updateGalleryController } from "@/controllers/gallery/updateGalleryController";
import { deleteGalleryController } from "@/controllers/gallery/deleteGalleryController";

const galleryRouter = new Hono();

galleryRouter.post("/", createGalleryController);
galleryRouter.get("/", listGalleryController);
galleryRouter.patch("/:id", updateGalleryController);
galleryRouter.delete("/:id", deleteGalleryController);

export { galleryRouter };
