
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../database/prisma.js';


export async function registerUser({ name, email, password }) {

  name = name.trim();
  email = email.trim().toLowerCase();

  const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN;
  const emailDomain = email.split('@')[1];

  if (emailDomain !== allowedDomain) {
    const error = new Error(
      'Apenas e-mails corporativos são permitidos.'
    );
    error.statusCode = 403;
    throw error;
  }

  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    const error = new Error('Este e-mail já está cadastrado.');
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const adminEmails = (process.env.ADMIN_EMAILS || '')
  .split(',')
  .map(email => email.trim().toLowerCase());

const role = adminEmails.includes(email)
  ? 'ADMIN'
  : 'USER';

const user = await prisma.user.create({
  data: {
    name,
    email,
    password: hashedPassword,
    role: role
  }
});
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}



export async function loginUser({ email, password }) {

  

  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    const error = new Error('E-mail ou senha inválidos.');
    error.statusCode = 401;
    throw error;
  }

  const passwordMatch = await bcrypt.compare(
    password,
    user.password
  );

  if (!passwordMatch) {
    const error = new Error('Senha ou email inválidos.');
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign(
    {
      sub: user.id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
}
