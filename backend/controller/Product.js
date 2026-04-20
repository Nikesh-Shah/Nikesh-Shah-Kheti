import prisma from '../config/prismaClient.js';
import cloudinary from '../config/cloudinary.js';
import { logCRUD, LogActions } from '../services/loggingService.js';
import {
  MSG_FAILED_TO_CREATE_PRODUCT,
  MSG_FAILED_TO_FETCH_PRODUCTS,
  MSG_PRODUCT_NOT_FOUND,
  MSG_FAILED_TO_FETCH_PRODUCT,
  MSG_FAILED_TO_UPDATE_PRODUCT,
  MSG_PRODUCT_DELETED_SUCCESSFULLY,
  MSG_FAILED_TO_DELETE_PRODUCT,
} from '../constants/message.constants.js';

const cloudinaryTimeoutMs = Number(process.env.CLOUDINARY_TIMEOUT_MS) || 120000;
const uploadToCloudinaryWithRetry = async (dataURI, options, maxRetries = 2) => {
  let attempt = 0;
  while (true) {
    try {
      return await cloudinary.uploader.upload(dataURI, {
        ...options,
        timeout: cloudinaryTimeoutMs,
      });
    } catch (error) {
      const isTimeout = error?.name === 'TimeoutError'
        || error?.http_code === 499
        || String(error?.message || '').toLowerCase().includes('timeout');

      if (!isTimeout || attempt >= maxRetries) {
        throw error;
      }

      const backoffMs = 500 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
      attempt += 1;
    }
  }
};

const mapVendorAsFarmer = (vendor) => {
  if (!vendor) return null;
  return {
    farmer_id: vendor.vendor_id,
    user_id: vendor.user_id,
    first_name: vendor.first_name,
    last_name: vendor.last_name,
    phone: vendor.phone,
    province: vendor.province,
    district: vendor.district,
    municipality: vendor.municipality,
    profile_image: vendor.profile_image || null,
    is_verified: vendor.is_verified,
    pan_image: vendor.pan_image || null,
    license_image: vendor.license_image || null,
  };
};

const mapProductForResponse = (product) => {
  const sellerAsFarmer = product.farmer || mapVendorAsFarmer(product.vendor);
  const normalizedImageUrls = Array.isArray(product.image_urls)
    ? product.image_urls.filter(Boolean)
    : [];
  const fallbackImageUrls = normalizedImageUrls.length > 0
    ? normalizedImageUrls
    : (product.image_url ? [product.image_url] : []);

  return {
    ...product,
    image_url: product.image_url || fallbackImageUrls[0] || null,
    image_urls: fallbackImageUrls,
    farmer_id: product.farmer_id ?? product.vendor_id ?? null,
    farmer: sellerAsFarmer,
  };
};

const getActor = async (userId) => {
  if (!userId) return null;
  return prisma.user.findUnique({
    where: { user_id: Number(userId) },
    include: {
      farmer: true,
      vendor: true,
    },
  });
};

const canManageProduct = (actor, role, product) => {
  if (!actor) return false;
  if (role === 'ADMIN') return true;
  if (role === 'FARMER') {
    return Boolean(actor.farmer && product.farmer_id === actor.farmer.farmer_id);
  }
  if (role === 'VENDOR') {
    return Boolean(actor.vendor && actor.vendor.is_verified && product.vendor_id === actor.vendor.vendor_id);
  }
  return false;
};

const canUseCategoryForRole = (categoryAudience, role) => {
  if (!categoryAudience || categoryAudience === 'BOTH') return true;
  if (role === 'VENDOR') return categoryAudience === 'VENDOR';
  if (role === 'FARMER') return categoryAudience === 'FARMER';
  return true;
};

const readProductImageUrls = async (productId) => {
  const rows = await prisma.$queryRaw`
    SELECT "image_urls"
    FROM "Product"
    WHERE "product_id" = ${Number(productId)}
    LIMIT 1
  `;

  const imageUrls = rows?.[0]?.image_urls;
  return Array.isArray(imageUrls) ? imageUrls.filter(Boolean) : [];
};

const writeProductImageUrls = async (productId, imageUrls) => {
  await prisma.$executeRaw`
    UPDATE "Product"
    SET "image_urls" = ${imageUrls}
    WHERE "product_id" = ${Number(productId)}
  `;
};

export const createProduct = async (req, res) => {
  try {
    const {
      farmer_id,
      vendor_id,
      category_id,
      name,
      description,
      quantity,
      unit,
      price,
      harvest_date,
      status,
      product_type,
      brand,
      model,
      composition,
      application,
      expiry_date,
    } = req.body;

    if (!category_id || !name || !quantity || !unit || !price) {
      return res.status(400).json({
        error: 'Missing required fields',
        details: 'category_id, name, quantity, unit, and price are required',
      });
    }

    const actor = await getActor(req.userId);
    if (!actor) {
      return res.status(401).json({ error: 'Unauthorized access' });
    }

    let sellerData = {};
    let sellerRoleForCategory = req.user?.role;

    if (req.user?.role === 'ADMIN') {
      if (farmer_id && !isNaN(Number(farmer_id))) {
        sellerData = { farmer_id: Number(farmer_id) };
        sellerRoleForCategory = 'FARMER';
      } else if (vendor_id && !isNaN(Number(vendor_id))) {
        sellerData = { vendor_id: Number(vendor_id) };
        sellerRoleForCategory = 'VENDOR';
      } else {
        return res.status(400).json({
          error: 'Seller is required',
          details: 'Provide farmer_id or vendor_id',
        });
      }
    } else if (req.user?.role === 'FARMER') {
      if (!actor.farmer) {
        return res.status(400).json({ error: 'Farmer profile not found' });
      }
      sellerData = { farmer_id: actor.farmer.farmer_id };
      sellerRoleForCategory = 'FARMER';
    } else if (req.user?.role === 'VENDOR') {
      if (!actor.vendor) {
        return res.status(400).json({ error: 'Vendor profile not found' });
      }
      if (!actor.vendor.is_verified) {
        return res.status(403).json({ error: 'Vendor profile is not verified by admin yet' });
      }
      sellerData = { vendor_id: actor.vendor.vendor_id };
      sellerRoleForCategory = 'VENDOR';
    } else {
      return res.status(403).json({ error: 'Only sellers can create products' });
    }

    const category = await prisma.category.findUnique({
      where: { category_id: Number(category_id) },
      select: { category_id: true, audience: true },
    });

    if (!category) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    if (!canUseCategoryForRole(category.audience, sellerRoleForCategory)) {
      return res.status(400).json({
        error: `Category is not allowed for ${sellerRoleForCategory.toLowerCase()} products`,
      });
    }

    const normalizedProductType = (product_type || (sellerRoleForCategory === 'VENDOR' ? 'OTHER' : 'AGRI_PRODUCE')).toUpperCase();
    const validProductTypes = ['AGRI_PRODUCE', 'FERTILIZER', 'CHEMICAL', 'EQUIPMENT', 'SEEDS', 'PESTICIDE', 'TOOLS', 'OTHER'];
    if (!validProductTypes.includes(normalizedProductType)) {
      return res.status(400).json({ error: 'Invalid product_type value' });
    }

    const normalizedStatus = status ? String(status).toUpperCase() : 'AVAILABLE';
    const validProductStatuses = ['ACTIVE', 'AVAILABLE', 'PENDING', 'SOLD_OUT', 'HARVESTING'];
    if (!validProductStatuses.includes(normalizedStatus)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    let image_url = null;
    let image_urls = [];

    if (req.files && req.files.length > 0) {
      const thumbnailIndex = parseInt(req.body.thumbnail_index || 0, 10);
      try {
        for (const file of req.files) {
          const b64 = Buffer.from(file.buffer).toString('base64');
          const dataURI = `data:${file.mimetype};base64,${b64}`;

          const uploadResult = await uploadToCloudinaryWithRetry(dataURI, {
            folder: 'kheti/products',
            resource_type: 'auto',
          });

          image_urls.push(uploadResult.secure_url);
        }

        image_url = image_urls[thumbnailIndex] || image_urls[0] || null;
      } catch (uploadError) {
        console.error('Product image upload failed, saving product without image:', uploadError);
      }
    }

    const product = await prisma.product.create({
      data: {
        ...sellerData,
        category_id: Number(category_id),
        name,
        description,
        image_url,
        quantity: Number(quantity),
        unit,
        price: Number(price),
        product_type: normalizedProductType,
        brand: brand || null,
        model: model || null,
        composition: composition || null,
        application: application || null,
        expiry_date: expiry_date ? new Date(expiry_date) : null,
        harvest_date: harvest_date ? new Date(harvest_date) : new Date(),
        status: normalizedStatus,
      },
      include: {
        farmer: true,
        vendor: true,
        category: true,
      },
    });

    if (image_urls.length > 0) {
      try {
        await writeProductImageUrls(product.product_id, image_urls);
      } catch (imageUrlsWriteError) {
        console.error('Failed to persist image_urls, product kept with image_url fallback:', imageUrlsWriteError);
      }
    }

    const persistedImageUrls = image_urls.length > 0
      ? image_urls
      : await readProductImageUrls(product.product_id);

    await logCRUD(req.userId, LogActions.PRODUCT_CREATE, 'Product', product.product_id, `Created product: ${name}`);

    res.status(201).json(mapProductForResponse({ ...product, image_urls: persistedImageUrls }));
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_PRODUCT, details: err.message });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const searchQuery = String(req.query.q || '').trim();
    const searchFilter = searchQuery
      ? {
        OR: [
          { name: { contains: searchQuery, mode: 'insensitive' } },
          { description: { contains: searchQuery, mode: 'insensitive' } },
          { category: { name: { contains: searchQuery, mode: 'insensitive' } } },
        ],
      }
      : undefined;

    const products = await prisma.product.findMany({
      where: searchFilter,
      include: {
        farmer: true,
        vendor: true,
        category: true,
        reviews: {
          select: {
            rating: true,
          },
        },
      },
    });

    const productsWithRating = await Promise.all(products.map(async (product) => {
      const { reviews, ...productData } = product;
      const averageRating = reviews.length > 0
        ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
        : 0;
      const persistedImageUrls = await readProductImageUrls(product.product_id);

      return {
        ...mapProductForResponse({ ...productData, image_urls: persistedImageUrls }),
        rating: Number(averageRating.toFixed(1)),
        reviewCount: reviews.length,
      };
    }));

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
        vendor: true,
        category: true,
        reviews: {
          select: {
            rating: true,
          },
        },
      },
    });

    if (!product) return res.status(404).json({ error: MSG_PRODUCT_NOT_FOUND });

    const { reviews, ...productData } = product;
    const averageRating = reviews.length > 0
      ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
      : 0;
    const persistedImageUrls = await readProductImageUrls(product.product_id);

    const productWithRating = {
      ...mapProductForResponse({ ...productData, image_urls: persistedImageUrls }),
      rating: Number(averageRating.toFixed(1)),
      reviewCount: reviews.length,
    };

    res.status(200).json(productWithRating);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_PRODUCT, details: err.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      category_id,
      name,
      description,
      quantity,
      unit,
      price,
      harvest_date,
      status,
      product_type,
      brand,
      model,
      composition,
      application,
      expiry_date,
    } = req.body;

    const actor = await getActor(req.userId);
    const existingProduct = await prisma.product.findUnique({
      where: { product_id: Number(id) },
      include: { farmer: true, vendor: true },
    });

    if (!existingProduct) {
      return res.status(404).json({ error: MSG_PRODUCT_NOT_FOUND });
    }

    if (!canManageProduct(actor, req.user?.role, existingProduct)) {
      if (req.user?.role === 'VENDOR' && actor?.vendor && !actor.vendor.is_verified) {
        return res.status(403).json({ error: 'Vendor profile is not verified by admin yet' });
      }
      return res.status(403).json({ error: 'You are not authorized to update this product' });
    }

    if (category_id !== undefined) {
      const category = await prisma.category.findUnique({
        where: { category_id: Number(category_id) },
        select: { audience: true },
      });

      if (!category) {
        return res.status(400).json({ error: 'Invalid category' });
      }

      const roleForCategory = existingProduct.vendor_id ? 'VENDOR' : existingProduct.farmer_id ? 'FARMER' : req.user?.role;
      if (!canUseCategoryForRole(category.audience, roleForCategory)) {
        return res.status(400).json({
          error: `Category is not allowed for ${roleForCategory.toLowerCase()} products`,
        });
      }
    }

    const normalizedProductType = product_type ? product_type.toUpperCase() : undefined;
    if (normalizedProductType) {
      const validProductTypes = ['AGRI_PRODUCE', 'FERTILIZER', 'CHEMICAL', 'EQUIPMENT', 'SEEDS', 'PESTICIDE', 'TOOLS', 'OTHER'];
      if (!validProductTypes.includes(normalizedProductType)) {
        return res.status(400).json({ error: 'Invalid product_type value' });
      }
    }

    let image_url = undefined;
    let image_urls = undefined;

    if (req.files && req.files.length > 0) {
      const thumbnailIndex = parseInt(req.body.thumbnail_index || 0, 10);
      try {
        const uploadedImageUrls = [];

        for (const file of req.files) {
          const b64 = Buffer.from(file.buffer).toString('base64');
          const dataURI = `data:${file.mimetype};base64,${b64}`;

          const uploadResult = await uploadToCloudinaryWithRetry(dataURI, {
            folder: 'kheti/products',
            resource_type: 'auto',
          });

          uploadedImageUrls.push(uploadResult.secure_url);
        }

        image_urls = uploadedImageUrls;
        image_url = uploadedImageUrls[thumbnailIndex] || uploadedImageUrls[0] || null;
      } catch (uploadError) {
        console.error('Product image upload failed during update, keeping existing image:', uploadError);
      }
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
        ...(normalizedProductType !== undefined ? { product_type: normalizedProductType } : {}),
        ...(brand !== undefined ? { brand: brand || null } : {}),
        ...(model !== undefined ? { model: model || null } : {}),
        ...(composition !== undefined ? { composition: composition || null } : {}),
        ...(application !== undefined ? { application: application || null } : {}),
        ...(expiry_date !== undefined ? { expiry_date: expiry_date ? new Date(expiry_date) : null } : {}),
        ...(harvest_date !== undefined ? { harvest_date: new Date(harvest_date) } : {}),
        ...(status !== undefined ? { status } : {}),
      },
      include: {
        farmer: true,
        vendor: true,
        category: true,
      },
    });

    if (image_urls !== undefined) {
      try {
        await writeProductImageUrls(product.product_id, image_urls);
      } catch (imageUrlsWriteError) {
        console.error('Failed to update image_urls, product kept with image_url fallback:', imageUrlsWriteError);
      }
    }

    const persistedImageUrls = image_urls !== undefined
      ? image_urls
      : await readProductImageUrls(product.product_id);

    await logCRUD(req.userId, LogActions.PRODUCT_UPDATE, 'Product', Number(id), `Updated product: ${product.name}`);

    res.status(200).json(mapProductForResponse({ ...product, image_urls: persistedImageUrls }));
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_PRODUCT, details: err.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const actor = await getActor(req.userId);

    const product = await prisma.product.findUnique({
      where: { product_id: Number(id) },
      include: { farmer: true, vendor: true },
    });

    if (!product) {
      return res.status(404).json({ error: MSG_PRODUCT_NOT_FOUND });
    }

    if (!canManageProduct(actor, req.user?.role, product)) {
      if (req.user?.role === 'VENDOR' && actor?.vendor && !actor.vendor.is_verified) {
        return res.status(403).json({ error: 'Vendor profile is not verified by admin yet' });
      }
      return res.status(403).json({ error: 'You are not authorized to delete this product' });
    }

    await prisma.product.delete({ where: { product_id: Number(id) } });

    await logCRUD(req.userId, LogActions.PRODUCT_DELETE, 'Product', Number(id), `Deleted product: ${product?.name || 'Unknown'}`);

    res.status(200).json({ message: MSG_PRODUCT_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_PRODUCT, details: err.message });
  }
};
