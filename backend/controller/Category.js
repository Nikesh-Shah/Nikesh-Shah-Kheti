import prisma from '../config/prismaClient.js';
import { MSG_FAILED_TO_CREATE_CATEGORY, MSG_FAILED_TO_FETCH_CATEGORIES, MSG_CATEGORY_NOT_FOUND,MSG_FAILED_TO_FETCH_CATEGORY,
  MSG_FAILED_TO_UPDATE_CATEGORY, MSG_CATEGORY_DELETED_SUCCESSFULLY, MSG_FAILED_TO_DELETE_CATEGORY
 } from '../constants/message.constants.js';


export const createCategory = async (req, res) => {
  try {
    const { name, image_url, description } = req.body;
    const category = await prisma.category.create({
      data: { name, image_url, description },
    });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_CATEGORY, details: err.message });
  }
};

export const getAllCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: { products: true },
    });
    res.status(200).json(categories);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CATEGORIES, details: err.message });
  }
};


export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({
      where: { category_id: Number(id) },
      include: { products: true },
    });
    if (!category) return res.status(404).json({ error: MSG_CATEGORY_NOT_FOUND });
    res.status(200).json(category);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CATEGORY, details: err.message });
  }
};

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
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_CATEGORY, details: err.message });
  }
};

// Delete Category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.category.delete({ where: { category_id: Number(id) } });
    res.status(200).json({ message: MSG_CATEGORY_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_CATEGORY, details: err.message });
  }
};
