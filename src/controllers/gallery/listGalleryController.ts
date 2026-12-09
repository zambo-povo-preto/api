import { findAllGalleryItems } from "@/models/GalleryModel";

export const listGalleryController = async (c: any) => {
    const items = await findAllGalleryItems(c.env);
    return c.json({ items }, 200);

};