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