import prisma from '../config/prismaClient.js';
import cloudinary from '../config/cloudinary.js';
import { logCRUD, LogActions, getRequestMetadata } from '../services/loggingService.js';
import { MSG_FAILED_TO_CREATE_PRODUCT, 
  MSG_FAILED_TO_FETCH_PRODUCTS, 
  MSG_PRODUCT_NOT_FOUND,
  MSG_FAILED_TO_FETCH_PRODUCT,
  MSG_FAILED_TO_UPDATE_PRODUCT,
   MSG_PRODUCT_DELETED_SUCCESSFULLY,
   MSG_FAILED_TO_DELETE_PRODUCT
   
  } from '../constants/message.constants.js';

export const createProduct = async (req, res) => {
  try {
    const { farmer_id, category_id, name, description, quantity, unit, price, harvest_date, status = 'AVAILABLE' } = req.body;
    
    // Validate required fields
    if (!farmer_id || isNaN(Number(farmer_id))) {
      return res.status(400).json({ 
        error: 'Invalid farmer_id', 
        details: 'farmer_id is required and must be a valid number' 
      });
    }

    if (!category_id || !name || !quantity || !unit || !price) {
      return res.status(400).json({ 
        error: 'Missing required fields', 
        details: 'category_id, name, quantity, unit, and price are required' 
      });
    }
    
    let image_url = null;

    // Upload images to Cloudinary if provided
    if (req.files && req.files.length > 0) {
      // Get thumbnail index from request, default to 0 (first image)
      const thumbnailIndex = parseInt(req.body.thumbnail_index || 0);
      
      // Use the specified thumbnail image
      const thumbnailFile = req.files[thumbnailIndex] || req.files[0];
      
      // Convert buffer to base64
      const b64 = Buffer.from(thumbnailFile.buffer).toString('base64');
      const dataURI = `data:${thumbnailFile.mimetype};base64,${b64}`;

      // Upload to Cloudinary
      const uploadResult = await cloudinary.uploader.upload(dataURI, {
        folder: 'kheti/products',
        resource_type: 'auto',
      });

      image_url = uploadResult.secure_url;
    }

    const product = await prisma.product.create({
      data: {
        farmer_id: Number(farmer_id),
        category_id: Number(category_id),
        name,
        description,
        image_url,
        quantity: Number(quantity),
        unit,
        price: Number(price),
        harvest_date: harvest_date ? new Date(harvest_date) : new Date(),
        status: status || 'AVAILABLE', // Default to AVAILABLE
      },
    });
    
    // Log product creation
    const { ipAddress } = getRequestMetadata(req);
    await logCRUD(Number(farmer_id), LogActions.PRODUCT_CREATE, 'Product', product.product_id, `Created product: ${name}`);
    
    res.status(201).json(product);
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_PRODUCT, details: err.message });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { 
        farmer: true, 
        category: true,
        reviews: {
          select: {
            rating: true
          }
        }
      },
    });
    
    // Calculate average rating for each product
    const productsWithRating = products.map(product => {
      const { reviews, ...productData } = product;
      const averageRating = reviews.length > 0
        ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
        : 0;
      
      return {
        ...productData,
        rating: Number(averageRating.toFixed(1)),
        reviewCount: reviews.length
      };
    });
    
    res.status(200).json(productsWithRating);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_PRODUCTS, details: err.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { product_id: Number(id) },
      include: { 
        farmer: true, 
        category: true,
        reviews: {
          select: {
            rating: true
          }
        }
      },
    });
    if (!product) return res.status(404).json({ error: MSG_PRODUCT_NOT_FOUND  });
    
    // Calculate average rating
    const { reviews, ...productData } = product;
    const averageRating = reviews.length > 0
      ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
      : 0;
    
    const productWithRating = {
      ...productData,
      rating: Number(averageRating.toFixed(1)),
      reviewCount: reviews.length
    };
    
    res.status(200).json(productWithRating);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_PRODUCT, details: err.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, name, description, quantity, unit, price, harvest_date, status } = req.body;
    
    let image_url = undefined;

    if (req.files && req.files.length > 0) {
      // Get thumbnail index from request, default to 0 (first image)
      const thumbnailIndex = parseInt(req.body.thumbnail_index || 0);
      
      // Use the specified thumbnail image
      const thumbnailFile = req.files[thumbnailIndex] || req.files[0];
      
      const b64 = Buffer.from(thumbnailFile.buffer).toString('base64');
      const dataURI = `data:${thumbnailFile.mimetype};base64,${b64}`;

      const uploadResult = await cloudinary.uploader.upload(dataURI, {
        folder: 'kheti/products',
        resource_type: 'auto',
      });

      image_url = uploadResult.secure_url;
    }

    const product = await prisma.product.update({
      where: { product_id: Number(id) },
      data: {
        ...(category_id !== undefined ? { category_id: Number(category_id) } : {}),
        ...(name !== undefined ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(image_url !== undefined ? { image_url } : {}),
        ...(quantity !== undefined ? { quantity: Number(quantity) } : {}),
        ...(unit !== undefined ? { unit } : {}),
        ...(price !== undefined ? { price: Number(price) } : {}),
        ...(harvest_date !== undefined ? { harvest_date: new Date(harvest_date) } : {}),
        ...(status !== undefined ? { status } : {}),
      },
    });
    
    // Log product update
    const { ipAddress } = getRequestMetadata(req);
    await logCRUD(req.userId, LogActions.PRODUCT_UPDATE, 'Product', Number(id), `Updated product: ${product.name}`);
    
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_PRODUCT, details: err.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({ where: { product_id: Number(id) } });
    
    await prisma.product.delete({ where: { product_id: Number(id) } });
    
    // Log product deletion
    const { ipAddress } = getRequestMetadata(req);
    await logCRUD(req.userId, LogActions.PRODUCT_DELETE, 'Product', Number(id), `Deleted product: ${product?.name || 'Unknown'}`);
    
    res.status(200).json({ message:  MSG_PRODUCT_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_PRODUCT, details: err.message });
  }
};
