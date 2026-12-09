import {
    deleteGalleryItem,
    findGalleryItemById,
} from "@/models/GalleryModel";

export const deleteGalleryController = async (c: any) => {
    const id = c.req.param("id");

    const existing = await findGalleryItemById(id, c.env);
    if (!existing) {
        return c.json({ message: "Registro da galeria não encontrado." }, 404);
    }

    await deleteGalleryItem(id, c.env);
    return c.json({ message: "Registro apagado com sucesso" }, 200);
};