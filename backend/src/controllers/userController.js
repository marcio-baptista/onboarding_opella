
import bcrypt from 'bcrypt';
import { prisma } from '../database/prisma.js';

// LISTAR TODOS OS USUÁRIOS
export async function getUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    return res.status(200).json(users);

  } catch (error) {
    console.error('Erro ao listar usuários:', error);

    return res.status(500).json({
      message: 'Erro interno ao listar usuários.'
    });
  }
}

// ATUALIZAR USUÁRIO
export async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { name, email, password, role } = req.body;

    const userId = Number(id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        message: 'ID de usuário inválido.'
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return res.status(404).json({
        message: 'Usuário não encontrado.'
      });
    }

    const data = {};

    if (name !== undefined) data.name = name;
    if (email !== undefined) data.email = email;
    if (role !== undefined) data.role = role;

    if (password) {
      data.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    });

    return res.status(200).json({
      message: 'Usuário atualizado com sucesso.',
      user: updatedUser
    });

  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);

    if (error.code === 'P2002') {
      return res.status(409).json({
        message: 'Este e-mail já está cadastrado.'
      });
    }

    return res.status(500).json({
      message: 'Erro interno ao atualizar usuário.'
    });
  }
}

// EXCLUIR USUÁRIO
export async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    const userId = Number(id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        message: 'ID de usuário inválido.'
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return res.status(404).json({
        message: 'Usuário não encontrado.'
      });
    }

    await prisma.user.delete({
      where: { id: userId }
    });

    return res.status(200).json({
      message: 'Usuário excluído com sucesso.'
    });

  } catch (error) {
    console.error('Erro ao excluir usuário:', error);

    return res.status(500).json({
      message: 'Erro interno ao excluir usuário.'
    });
  }
}
