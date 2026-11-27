
import { prisma } from '../database/prisma.js';

export async function createProduct(data) {
  if (!data.name || data.price == null) {
    throw new Error('Nome e preço são obrigatórios.');
  }

  if (data.price < 0) {
    throw new Error('O preço não pode ser negativo.');
  }

  return await prisma.product.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      stock: data.stock ?? 0
    }
  });
}

export async function getProducts() {
  return await prisma.product.findMany();
}

export async function getProductById(id) {
  const product = await prisma.product.findUnique({
    where: { id: Number(id) }
  });

  if (!product) {
    throw new Error('Produto não encontrado.');
  }

  return product;
}

export async function updateProduct(id, data) {
  return await prisma.product.update({
    where: { id: Number(id) },
    data
  });
}

export async function deleteProduct(id) {
  return await prisma.product.delete({
    where: { id: Number(id) }
  });
}
