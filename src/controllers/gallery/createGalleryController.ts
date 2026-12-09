import { getAppContext } from "@/helpers/getAppContext";
import { createGalleryItem } from "@/models/GalleryModel";

//Criar um álbum em galeria
export const createGalleryController = async (c: any) => {
    const { inputs } = await getAppContext(c);
    const {
        title,
        description,
        image,
        date,
        location,
        photographer,
        externalUrl,
        accentColor,
    } = inputs;

    if (!title || !description || !image || !date) {
        return c.json(
            {
                message:
                    "Os campos 'title', 'description', 'image', e 'date' são obrigatórios.",
            },
            400,
        );
    }

    const item = await createGalleryItem(
        {
            title,
            description,
            image,
            date,
            location,
            photographer,
            externalUrl,
            accentColor,
        },
        c.env,
    );

    return c.json({ item }, 201)
};
