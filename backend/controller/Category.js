import prisma from '../config/prismaClient.js';

// Create Category
export const createCategory = async (req, res) => {
  try {
    const { name, image_url, description } = req.body;
    const category = await prisma.category.create({
      data: { name, image_url, description },
    });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create category', details: err.message });
  }
};

// Get All Categories
export const getAllCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: { products: true },
    });
    res.status(200).json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories', details: err.message });
  }
};

// Get Category by ID
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({
      where: { category_id: Number(id) },
      include: { products: true },
    });
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.status(200).json(category);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch category', details: err.message });
  }
};

// Update Category
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, image_url, description } = req.body;
    const category = await prisma.category.update({
      where: { category_id: Number(id) },
      data: { name, image_url, description },
    });
    res.status(200).json(category);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update category', details: err.message });
  }
};

// Delete Category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.category.delete({ where: { category_id: Number(id) } });
    res.status(200).json({ message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category', details: err.message });
  }
};
