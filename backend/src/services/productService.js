import { Prisma } from '@prisma/client';
import { prisma } from '../database/prisma.js';

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function validateId(id) {
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw createError('ID do produto inválido.', 400);
  }

  return parsedId;
}

function validateProductData(data, partial = false) {
  const allowedFields = ['name', 'description', 'price', 'stock'];

  const receivedFields = Object.keys(data);

  const invalidFields = receivedFields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw createError(
      `Campos não permitidos: ${invalidFields.join(', ')}`,
      400
    );
  }

  if (!partial && (!data.name || data.price == null)) {
    throw createError('Nome e preço são obrigatórios.', 400);
  }

  const validatedData = {};

  if (Object.hasOwn(data, 'name')) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      throw createError('O nome do produto é inválido.', 400);
    }

    validatedData.name = data.name.trim();
  }

  if (Object.hasOwn(data, 'description')) {
    if (
      data.description !== null &&
      typeof data.description !== 'string'
    ) {
      throw createError('A descrição deve ser um texto.', 400);
    }

    validatedData.description = data.description;
  }

  if (Object.hasOwn(data, 'price')) {
    const price = Number(data.price);

    if (!Number.isFinite(price) || price < 0) {
      throw createError(
        'O preço deve ser um número válido e não negativo.',
        400
      );
    }

    validatedData.price = new Prisma.Decimal(String(data.price));
  }

  if (Object.hasOwn(data, 'stock')) {
    if (
      !Number.isInteger(data.stock) ||
      data.stock < 0
    ) {
      throw createError(
        'O estoque deve ser um número inteiro não negativo.',
        400
      );
    }

    validatedData.stock = data.stock;
  }

  if (partial && receivedFields.length === 0) {
    throw createError('Informe pelo menos um campo para atualizar.', 400);
  }

  return validatedData;
}

export async function createProduct(data) {
  const validatedData = validateProductData(data);

  return prisma.product.create({
    data: {
      ...validatedData,
      stock: validatedData.stock ?? 0
    }
  });
}

export async function getProducts() {
  return prisma.product.findMany({
    orderBy: {
      createdAt: 'desc'
    }
  });
}

export async function getProductById(id) {
  const productId = validateId(id);

  const product = await prisma.product.findUnique({
    where: { id: productId }
  });

  if (!product) {
    throw createError('Produto não encontrado.', 404);
  }

  return product;
}

export async function updateProduct(id, data) {
  const productId = validateId(id);

  const validatedData = validateProductData(data, true);

  await getProductById(productId);

  return prisma.product.update({
    where: { id: productId },
    data: validatedData
  });
}

export async function deleteProduct(id) {
  const productId = validateId(id);

  await getProductById(productId);

  return prisma.product.delete({
    where: { id: productId }
  });
}