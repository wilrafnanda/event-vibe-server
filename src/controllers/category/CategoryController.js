import Category from "../../models/categoriesModel.js";

const createSlug = (value) =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const createCategory = async (req, res) => {
  try {
    const { name, slug, icon, color, isActive, order } = req.body;

    if (!name || !name.toString().trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const finalSlug = createSlug(slug || name);
    if (!finalSlug) {
      return res.status(400).json({
        success: false,
        message: "A valid category slug is required",
      });
    }

    const category = await Category.create({
      name: name.toString().trim(),
      slug: finalSlug,
      icon,
      color,
      isActive,
      order,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists",
      });
    }

    if (error?.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create category error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ order: 1, name: 1 });

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};