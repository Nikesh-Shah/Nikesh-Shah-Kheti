import prisma from '../config/prismaClient.js';

export const createCartForUser = async (user_id) => {
  return await prisma.cart.create({
    data: {
      user_id,
    },
  });
};

export const getCartWithItems = async (cart_id) => {
  return await prisma.cart.findUnique({
    where: { cart_id },
    include: {
      cart_items: {
        include: {
          product: {
            include: {
              farmer: true,
              vendor: true,
            },
          },
        },
      },
      user: true,
    },
  });
};

export const addItemToCart = async (cart_id, product_id, quantity) => {
  const existingItem = await prisma.cartItem.findFirst({
    where: { cart_id, product_id },
  });

  if (existingItem) {
    return await prisma.cartItem.update({
      where: { cart_item_id: existingItem.cart_item_id },
      data: { quantity: existingItem.quantity + quantity },
    });
  }

  return await prisma.cartItem.create({
    data: { cart_id, product_id, quantity },
  });
};

export const removeItemFromCart = async (cart_item_id) => {
  return await prisma.cartItem.delete({
    where: { cart_item_id },
  });
};

export const clearCart = async (cart_id) => {
  return await prisma.cartItem.deleteMany({
    where: { cart_id },
  });
};

export const calculateCartTotal = async (cart_id) => {
  const cart = await prisma.cart.findUnique({
    where: { cart_id },
    include: {
      cart_items: {
        include: {
          product: {
            include: {
              farmer: true,
              vendor: true,
            },
          },
        },
      },
    },
  });

  return cart.cart_items.reduce((total, item) => {
    return total + item.product.price * item.quantity;
  }, 0);
};
