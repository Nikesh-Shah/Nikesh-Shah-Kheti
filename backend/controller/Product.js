import prisma from '../config/prismaClient.js';

// Create Product
export const createProduct = async (req, res) => {
  try {
    const { farmer_id, category_id, name, description, quantity, unit, price, harvest_date, status } = req.body;
    const product = await prisma.product.create({
      data: {
        farmer_id,
        category_id,
        name,
        description,
        quantity,
        unit,
        price,
        harvest_date: new Date(harvest_date),
        status,
      },
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product', details: err.message });
  }
};

// Get All Products
export const getAllProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { farmer: true, category: true },
    });
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products', details: err.message });
  }
};

// Get Product by ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { product_id: Number(id) },
      include: { farmer: true, category: true },
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product', details: err.message });
  }
};

// Update Product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, name, description, quantity, unit, price, harvest_date, status } = req.body;
    const product = await prisma.product.update({
      where: { product_id: Number(id) },
      data: {
        category_id,
        name,
        description,
        quantity,
        unit,
        price,
        harvest_date: harvest_date ? new Date(harvest_date) : undefined,
        status,
      },
    });
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product', details: err.message });
  }
};

// Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { product_id: Number(id) } });
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product', details: err.message });
  }
};
