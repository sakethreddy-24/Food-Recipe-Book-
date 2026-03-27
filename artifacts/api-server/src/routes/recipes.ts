import { Router, type IRouter } from "express";
import { db, recipesTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import { CreateRecipeBody, UpdateRecipeBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/recipes", async (req, res) => {
  try {
    const { category, search } = req.query as { category?: string; search?: string };

    const rows = await db
      .select({
        id: recipesTable.id,
        title: recipesTable.title,
        description: recipesTable.description,
        categoryId: recipesTable.categoryId,
        categoryName: categoriesTable.name,
        categoryEmoji: categoriesTable.emoji,
        prepTime: recipesTable.prepTime,
        cookTime: recipesTable.cookTime,
        servings: recipesTable.servings,
        difficulty: recipesTable.difficulty,
        ingredients: recipesTable.ingredients,
        steps: recipesTable.steps,
        imageUrl: recipesTable.imageUrl,
        tags: recipesTable.tags,
        createdAt: recipesTable.createdAt,
        updatedAt: recipesTable.updatedAt,
      })
      .from(recipesTable)
      .innerJoin(categoriesTable, eq(recipesTable.categoryId, categoriesTable.id))
      .where(
        and(
          category ? eq(categoriesTable.slug, category) : undefined,
          search ? ilike(recipesTable.title, `%${search}%`) : undefined,
        )
      )
      .orderBy(sql`${recipesTable.createdAt} DESC`);

    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch recipes");
    res.status(500).json({ error: "Failed to fetch recipes" });
  }
});

router.get("/recipes/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid recipe ID" });

    const rows = await db
      .select({
        id: recipesTable.id,
        title: recipesTable.title,
        description: recipesTable.description,
        categoryId: recipesTable.categoryId,
        categoryName: categoriesTable.name,
        categoryEmoji: categoriesTable.emoji,
        prepTime: recipesTable.prepTime,
        cookTime: recipesTable.cookTime,
        servings: recipesTable.servings,
        difficulty: recipesTable.difficulty,
        ingredients: recipesTable.ingredients,
        steps: recipesTable.steps,
        imageUrl: recipesTable.imageUrl,
        tags: recipesTable.tags,
        createdAt: recipesTable.createdAt,
        updatedAt: recipesTable.updatedAt,
      })
      .from(recipesTable)
      .innerJoin(categoriesTable, eq(recipesTable.categoryId, categoriesTable.id))
      .where(eq(recipesTable.id, id))
      .limit(1);

    if (rows.length === 0) return res.status(404).json({ error: "Recipe not found" });
    res.json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch recipe");
    res.status(500).json({ error: "Failed to fetch recipe" });
  }
});

router.post("/recipes", async (req, res) => {
  try {
    const parsed = CreateRecipeBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

    const data = parsed.data;
    const [recipe] = await db.insert(recipesTable).values({
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      prepTime: data.prepTime,
      cookTime: data.cookTime,
      servings: data.servings,
      difficulty: data.difficulty as "Easy" | "Medium" | "Hard",
      ingredients: data.ingredients,
      steps: data.steps,
      imageUrl: data.imageUrl ?? null,
      tags: data.tags,
    }).returning();

    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, recipe.categoryId)).limit(1);

    res.status(201).json({
      ...recipe,
      categoryName: cat?.name ?? "",
      categoryEmoji: cat?.emoji ?? "🍽️",
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create recipe");
    res.status(500).json({ error: "Failed to create recipe" });
  }
});

router.put("/recipes/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid recipe ID" });

    const parsed = UpdateRecipeBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

    const data = parsed.data;
    const [recipe] = await db.update(recipesTable).set({
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      prepTime: data.prepTime,
      cookTime: data.cookTime,
      servings: data.servings,
      difficulty: data.difficulty as "Easy" | "Medium" | "Hard",
      ingredients: data.ingredients,
      steps: data.steps,
      imageUrl: data.imageUrl ?? null,
      tags: data.tags,
      updatedAt: new Date(),
    })
    .where(eq(recipesTable.id, id))
    .returning();

    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, recipe.categoryId)).limit(1);

    res.json({
      ...recipe,
      categoryName: cat?.name ?? "",
      categoryEmoji: cat?.emoji ?? "🍽️",
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update recipe");
    res.status(500).json({ error: "Failed to update recipe" });
  }
});

router.delete("/recipes/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid recipe ID" });

    const [deleted] = await db.delete(recipesTable).where(eq(recipesTable.id, id)).returning();
    if (!deleted) return res.status(404).json({ error: "Recipe not found" });

    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to delete recipe");
    res.status(500).json({ error: "Failed to delete recipe" });
  }
});

export default router;
