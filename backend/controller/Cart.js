import prisma from '../config/prismaClient.js';
import * as cartService from '../services/cartService.js';
import {
  MSG_FAILED_TO_CREATE_CART,
  MSG_FAILED_TO_FETCH_CARTS,
  MSG_CART_NOT_FOUND,
  MSG_FAILED_TO_UPDATE_CART,
  MSG_CART_DELETED_SUCCESSFULLY,
  MSG_FAILED_TO_DELETE_CART
} from '../constants/message.constants.js';

const mapVendorAsFarmer = (vendor) => {
  if (!vendor) return null;
  return {
    farmer_id: vendor.vendor_id,
    first_name: vendor.first_name,
    last_name: vendor.last_name,
    province: vendor.province,
    district: vendor.district,
    municipality: vendor.municipality,
    profile_image: vendor.profile_image || null,
    is_verified: vendor.is_verified,
  };
};

const mapProductForResponse = (product) => {
  if (!product) return null;
  return {
    ...product,
    farmer_id: product.farmer_id ?? product.vendor_id ?? null,
    farmer: product.farmer || mapVendorAsFarmer(product.vendor),
  };
};

const mapCartForResponse = (cart) => {
  if (!cart) return null;
  return {
    ...cart,
    cart_items: (cart.cart_items || []).map((item) => ({
      ...item,
      product: mapProductForResponse(item.product),
    })),
  };
};

export const createCart = async (req, res) => {
  try {
    const { user_id } = req.body;
    const cart = await prisma.cart.create({
      data: {
        user_id,
      },
      include: {
        cart_items: {
          include: {
            product: {
              include: { farmer: true, vendor: true },
            },
          },
        },
      },
    });
    res.status(201).json(mapCartForResponse(cart));
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_CART, details: err.message });
  }
};

export const getAllCarts = async (req, res) => {
  try {
    const carts = await prisma.cart.findMany({
      include: {
        cart_items: {
          include: {
            product: {
              include: { farmer: true, vendor: true },
            },
          },
        },
        user: true,
      },
    });
    res.status(200).json(carts.map(mapCartForResponse));
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CARTS, details: err.message });
  }
};

export const getCartById = async (req, res) => {
  try {
    const { id } = req.params;
    const cart = await prisma.cart.findUnique({
      where: { cart_id: Number(id) },
      include: {
        cart_items: {
          include: {
            product: {
              include: { farmer: true, vendor: true },
            },
          },
        },
        user: true,
      },
    });
    if (!cart) {
      return res.status(404).json({ error: MSG_CART_NOT_FOUND });
    }
    res.status(200).json(mapCartForResponse(cart));
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CARTS, details: err.message });
  }
};

export const getCartByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;
    const cart = await prisma.cart.findFirst({
      where: { user_id: Number(user_id) },
      include: {
        cart_items: {
          include: {
            product: {
              include: { farmer: true, vendor: true },
            },
          },
        },
        user: true,
      },
    });
    if (!cart) {
      return res.status(404).json({ error: MSG_CART_NOT_FOUND });
    }
    res.status(200).json(mapCartForResponse(cart));
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CARTS, details: err.message });
  }
};

export const updateCart = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id } = req.body;
    const cart = await prisma.cart.update({
      where: { cart_id: Number(id) },
      data: {
        user_id,
      },
      include: {
        cart_items: {
          include: {
            product: {
              include: { farmer: true, vendor: true },
            },
          },
        },
      },
    });
    res.status(200).json(mapCartForResponse(cart));
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_CART, details: err.message });
  }
};

export const deleteCart = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.cart.delete({
      where: { cart_id: Number(id) },
    });
    res.status(200).json({ message: MSG_CART_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_CART, details: err.message });
  }
};

export const addItemToCart = async (req, res) => {
  try {
    const { cart_id, product_id, quantity } = req.body;
    const cartItem = await cartService.addItemToCart(
      Number(cart_id),
      Number(product_id),
      Number(quantity)
    );
    res.status(201).json(cartItem);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add item to cart', details: err.message });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const cartItem = await prisma.cartItem.update({
      where: { cart_item_id: Number(id) },
      data: { quantity: Number(quantity) },
      include: {
        product: {
          include: { farmer: true, vendor: true },
        },
      },
    });
    res.status(200).json({
      ...cartItem,
      product: mapProductForResponse(cartItem.product),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart item', details: err.message });
  }
};

export const removeItemFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    await cartService.removeItemFromCart(Number(id));
    res.status(200).json({ message: 'Item removed from cart successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove item from cart', details: err.message });
  }
};

export const clearCart = async (req, res) => {
  try {
    const { id } = req.params;
    await cartService.clearCart(Number(id));
    res.status(200).json({ message: 'Cart cleared successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear cart', details: err.message });
  }
};
