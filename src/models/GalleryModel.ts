export type GalleryItem = {
    id: string;
    title: string;
    description: string;
    image: string;
    date: string;
    location: string | null;
    photographer: string | null;
    externalUrl: string | null;
    accentColor: string;
    createdAt: string;
    updatedAt: string;
};

const formatTimestamp = (value: unknown) => {
    if (!value) return "";
    return typeof value === "string"
        ? value
        : value instanceof Date
            ? value.toISOString()
            : String(value);
};

const mapGalleryRow = (row: Record<string, unknown>): GalleryItem => ({
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    image: String(row.image),
    date: String(row.date),
    location: row.location ? String(row.location) : null,
    photographer: row.photographer ? String(row.photographer) : null,
    externalUrl: row.externalUrl ? String(row.externalUrl) : null,
    accentColor: row.accentColor ? String(row.accentColor) : "#dd341f",
    createdAt: formatTimestamp(row.createdAt),
    updatedAt: formatTimestamp(row.updatedAt),
});

// Criar registro na galeria
export const createGalleryItem = async (
    data: {
        title: string;
        description: string;
        image: string;
        date: string;
        location?: string | null;
        photographer?: string | null;
        externalUrl?: string | null;
        accentColor?: string | null;
    },
    env: Bindings,
) => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const res = await env.DB.prepare(`
    INSERT INTO gallery (id, title, description, image, date, location, photographer, externalUrl, accentColor, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING *
  `)
        .bind(
            id,
            data.title,
            data.description,
            data.image,
            data.date,
            data.location ?? null,
            data.photographer ?? null,
            data.externalUrl ?? null,
            data.accentColor ?? "#dd341f",
            now,
            now,
        )
        .all();

    const item = res.results?.[0];
    if (!item) return null;

    return mapGalleryRow(item as Record<string, unknown>);
};

// Listar todos os registros
export const findAllGalleryItems = async (env: Bindings) => {
    const res = await env.DB.prepare(`
    SELECT * FROM gallery ORDER BY createdAt DESC
  `).all();

    return (res.results ?? []).map((row) =>
        mapGalleryRow(row as Record<string, unknown>),
    );
};

// Buscar registro por ID
export const findGalleryItemById = async (id: string, env: Bindings) => {
    const res = await env.DB.prepare(`
    SELECT * FROM gallery WHERE id = ?
  `)
        .bind(id)
        .all();

    const item = res.results?.[0];
    if (!item) return null;

    return mapGalleryRow(item as Record<string, unknown>);
};

// Atualizar registro
export const updateGalleryItem = async (
    id: string,
    data: {
        title?: string;
        description?: string;
        image?: string;
        date?: string;
        location?: string | null;
        photographer?: string | null;
        externalUrl?: string | null;
        accentColor?: string | null;
    },
    env: Bindings,
) => {
    const updates: string[] = [];
    const params: unknown[] = [];

    if (data.title !== undefined) { updates.push("title = ?"); params.push(data.title); }
    if (data.description !== undefined) { updates.push("description = ?"); params.push(data.description); }
    if (data.image !== undefined) { updates.push("image = ?"); params.push(data.image); }
    if (data.date !== undefined) { updates.push("date = ?"); params.push(data.date); }
    if (data.location !== undefined) { updates.push("location = ?"); params.push(data.location); }
    if (data.photographer !== undefined) { updates.push("photographer = ?"); params.push(data.photographer); }
    if (data.externalUrl !== undefined) { updates.push("externalUrl = ?"); params.push(data.externalUrl); }
    if (data.accentColor !== undefined) { updates.push("accentColor = ?"); params.push(data.accentColor); }

    if (updates.length === 0) return findGalleryItemById(id, env);

    updates.push("updatedAt = ?");
    params.push(new Date().toISOString());
    params.push(id);

    const res = await env.DB.prepare(`
    UPDATE gallery
    SET ${updates.join(", ")}
    WHERE id = ?
    RETURNING *
  `)
        .bind(...params)
        .all();

    const item = res.results?.[0];
    if (!item) return null;

    return mapGalleryRow(item as Record<string, unknown>);
};

// Excluir registro
export const deleteGalleryItem = async (id: string, env: Bindings) => {
    await env.DB.prepare(`
    DELETE FROM gallery WHERE id = ?
  `)
        .bind(id)
        .run();
};