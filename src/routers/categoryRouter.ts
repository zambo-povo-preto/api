import { createCategoryController } from "@/controllers/categories/createCategoryController";
import { deleteCategoryController } from "@/controllers/categories/deleteCategoryController";
import { getCategoryController } from "@/controllers/categories/getCategoryController";
import { listCategoriesController } from "@/controllers/categories/listCategoriesController";
import { updateCategoryController } from "@/controllers/categories/updateCategoryController";
import { authMiddleware } from "@/middlewares/authMiddleware";
import { Hono } from "hono";

const app = new Hono();

app.get("/", listCategoriesController);
app.get("/:id", getCategoryController);
app.post("/", authMiddleware, createCategoryController);
app.put("/:id", authMiddleware, updateCategoryController);
app.delete("/:id", authMiddleware, deleteCategoryController);

export { app as categoryRouter };
