
import * as authService from '../services/authService.js';

// CADASTRO DE USUÁRIO
export async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Nome, e-mail e senha são obrigatórios.'
      });
    }

    const user = await authService.registerUser({
      name,
      email,
      password
    });

    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso.',
      user
    });

  } catch (error) {
    console.error('Erro no cadastro:', error);

    return res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : 'Erro interno ao cadastrar usuário.'
    });
  }
}

// LOGIN DE USUÁRIO
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'E-mail e senha são obrigatórios.'
      });
    }

    const result = await authService.loginUser({
      email,
      password
    });

    return res.status(200).json({
      message: 'Login realizado com sucesso.',
      ...result
    });

  } catch (error) {
    console.error('Erro no login:', error);

    return res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : 'Erro interno ao realizar login.'
    });
  }
}
