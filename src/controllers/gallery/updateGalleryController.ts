import {
    findGalleryItemById,
    updateGalleryItem,
} from "@/models/GalleryModel";

export const updateGalleryController = async (c: any) => {
    const id = c.req.param("id");
    const body = await c.req.json();

    const existing = await findGalleryItemById(id, c.env);
    if (!existing) {
        return c.json({ message: "Registro da galeria n]ao econtrado. " }, 404);
    }

    const item = await updateGalleryItem(id, body, c.env);
    return c.json({ message: "Registro atualizado! ", item }, 200);
};