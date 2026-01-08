import prisma from '../config/prismaClient.js';

export const findOAuthByProviderAndProviderUserId = async (provider, provider_user_id) => {
  return await prisma.oAuth.findFirst({
    where: {
        provides: provider,
        provider_user_id: provider_user_id
    }
    });
};

export const createOAuth = async (provider, provider_user_id, user_id) => {
  return await prisma.oAuth.create({
    data: {
        provides: provider,
        provider_user_id: provider_user_id,
        user_id: user_id
    }
    });
};