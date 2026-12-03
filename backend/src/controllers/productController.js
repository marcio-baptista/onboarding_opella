import * as productService from '../services/productService.js';

export async function createProduct(req, res, next) {
  try {
    const product = await productService.createProduct(req.body);

    return res.status(201).json({
      message: 'Produto cadastrado com sucesso!',
      product
    });
  } catch (error) {
    next(error);
  }
}

export async function getProducts(req, res, next) {
  try {
    const products = await productService.getProducts();

    return res.status(200).json(products);
  } catch (error) {
    next(error);
  }
}

export async function getProductById(req, res, next) {
  try {
    const product = await productService.getProductById(req.params.id);

    return res.status(200).json(product);
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await productService.updateProduct(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      message: 'Produto atualizado com sucesso!',
      product
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    await productService.deleteProduct(req.params.id);

    return res.status(200).json({
      message: 'Produto excluído com sucesso!'
    });
  } catch (error) {
    next(error);
  }
}
export async function restoreProduct(id) {
  const product = await prisma.product.findUnique({
    where: { id: Number(id) }
  });

  if (!product) {
    throw new Error('Produto não encontrado.');
  }

  if (!product.deletedAt) {
    throw new Error('Este produto não está excluído.');
  }

  return await prisma.product.update({
    where: { id: Number(id) },
    data: {
      deletedAt: null
    }
  });
}

export async function getDeletedProducts() {
  return await prisma.product.findMany({
    where: {
      deletedAt: {
        not: null
      }
    }
  });

}