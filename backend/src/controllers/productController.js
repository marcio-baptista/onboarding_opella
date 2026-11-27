
import * as productService from '../services/productService.js';

export async function createProduct(req, res, next) {
  try {
    const { name, description, price, stock } = req.body;

    const product = await productService.createProduct({
      name,
      description,
      price,
      stock
    });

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
    const { id } = req.params;

    const product = await productService.getProductById(id);

    return res.status(200).json(product);

  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;

    const product = await productService.updateProduct(id, req.body);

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
    const { id } = req.params;

    await productService.deleteProduct(id);

    return res.status(200).json({
      message: 'Produto excluído com sucesso!'
    });

  } catch (error) {
    next(error);
  }
}
