
import jwt from 'jsonwebtoken';

export function authenticate(req, res, next) {
  try {
    // Recupera o token do cabeçalho HTTP
    const authHeader = req.headers.authorization;

   if (!authHeader) {
  return res.status(401).json({
    message: 'Token não informado.'
  });
}

    // Formato esperado: Bearer TOKEN
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({
        message: 'Formato de token inválido.'
      });
    }

    // Valida o JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Disponibiliza os dados do usuário para as próximas etapas
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };

    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Token inválido ou expirado.'
    });
  }
}
