
const idParameter = {
  name: 'id',
  in: 'path',
  required: true,
  schema: {
    type: 'integer'
  }
};

function jsonBody(schema) {
  return {
    required: true,
    content: {
      'application/json': { schema }
    }
  };
}

function responses(successCode, description, errors = {}) {
  return {
    [successCode]: { description },
    ...errors,
    500: { description: 'Erro interno do servidor' }
  };
}

const authErrors = {
  401: { description: 'Token inválido, ausente ou expirado' }
};

const adminErrors = {
  ...authErrors,
  403: { description: 'Usuário sem permissão administrativa' }
};

const productProperties = {
  name: {
    type: 'string',
    example: 'Produto de teste'
  },
  description: {
    type: 'string',
    nullable: true,
    example: 'Descrição do produto'
  },
  price: {
    type: 'number',
    example: 99.90
  },
  stock: {
    type: 'integer',
    example: 10
  }
};

const swaggerDocument = {
  openapi: '3.0.3',

  info: {
    title: 'Opella API',
    version: '1.0.0',
  },

  servers: [
    {
      url: '/api',
      description: 'Servidor da API'
    }
  ],

  tags: [
    {
      name: 'Authentication',
      description: 'Cadastro e autenticação'
    },
    {
      name: 'Users',
      description: 'Gerenciamento de usuários'
    },
    {
      name: 'Products',
      description: 'Gerenciamento de produtos'
    }
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },

  security: [
    {
      bearerAuth: []
    }
  ],

  paths: {

    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Cadastrar novo usuário',
        description: 'Cria um usuário com a permissão USER.',
        security: [],

        requestBody: jsonBody({
          type: 'object',
          required: ['name', 'email', 'password'],

          properties: {
            name: {
              type: 'string',
              example: 'Usuário Teste'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'teste@empresa.com'
            },
            password: {
              type: 'string',
              format: 'password'
            }
          }
        }),

        responses: responses(201, 'Usuário cadastrado', {
          400: { description: 'Campos obrigatórios ausentes' },
          403: { description: 'Domínio de e-mail não permitido' },
          409: { description: 'E-mail já cadastrado' }
        })
      }
    },

    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Realizar login',
        description: 'Autentica o usuário e retorna um token JWT.',
        security: [],

        requestBody: jsonBody({
          type: 'object',
          required: ['email', 'password'],

          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'teste@empresa.com'
            },
            password: {
              type: 'string',
              format: 'password'
            }
          }
        }),

        responses: responses(200, 'Login realizado', {
          400: { description: 'Campos obrigatórios ausentes' },
          401: { description: 'E-mail ou senha inválidos' }
        })
      }
    },

    '/users': {
      get: {
        tags: ['Users'],
        summary: 'Listar usuários',
        description: 'Acesso exclusivo para ADMIN.',

        responses: responses(200, 'Usuários encontrados', {
          ...adminErrors
        })
      }
    },

    '/users/{id}': {

      put: {
        tags: ['Users'],
        summary: 'Atualizar usuário',
        description: 'Acesso exclusivo para ADMIN.',
        parameters: [idParameter],

        requestBody: jsonBody({
          type: 'object',
          properties: {
            name: {
              type: 'string'
            },
            email: {
              type: 'string',
              format: 'email'
            },
            password: {
              type: 'string',
              format: 'password'
            },
            role: {
              type: 'string',
              enum: ['ADMIN', 'USER']
            }
          }
        }),

        responses: responses(200, 'Usuário atualizado', {
          ...adminErrors,
          400: { description: 'ID inválido' },
          404: { description: 'Usuário não encontrado' },
          409: { description: 'E-mail já cadastrado' }
        })
      },

      delete: {
        tags: ['Users'],
        summary: 'Excluir usuário',
        description: 'Acesso exclusivo para ADMIN.',
        parameters: [idParameter],

        responses: responses(200, 'Usuário excluído', {
          ...adminErrors,
          400: { description: 'ID inválido' },
          404: { description: 'Usuário não encontrado' }
        })
      }
    },


    '/products': {

      get: {
        tags: ['Products'],
        summary: 'Listar produtos ativos',
        description: 'Disponível para ADMIN e USER.',

        responses: responses(200, 'Produtos encontrados', {
          ...authErrors
        })
      },

      post: {
        tags: ['Products'],
        summary: 'Cadastrar produto',
        description: 'Acesso exclusivo para ADMIN.',

        requestBody: jsonBody({
          type: 'object',
          required: ['name', 'price'],
          properties: productProperties
        }),

        responses: responses(201, 'Produto cadastrado', {
          ...adminErrors,
          400: { description: 'Dados inválidos' }
        })
      }
    },

    '/products/{id}': {

      get: {
        tags: ['Products'],
        summary: 'Buscar produto por ID',
        description: 'Disponível para ADMIN e USER.',
        parameters: [idParameter],

        responses: responses(200, 'Produto encontrado', {
          ...authErrors,
          400: { description: 'ID inválido' },
          404: { description: 'Produto não encontrado' }
        })
      },

      put: {
        tags: ['Products'],
        summary: 'Atualizar produto',
        description: 'Acesso exclusivo para ADMIN.',
        parameters: [idParameter],

        requestBody: jsonBody({
          type: 'object',
          properties: productProperties
        }),

        responses: responses(200, 'Produto atualizado', {
          ...adminErrors,
          400: { description: 'Dados inválidos' },
          404: { description: 'Produto não encontrado' }
        })
      },

      delete: {
        tags: ['Products'],
        summary: 'Excluir produto logicamente',
        description: 'Define deletedAt sem remover o registro.',
        parameters: [idParameter],

        responses: responses(200, 'Produto excluído', {
          ...adminErrors
        })
      }
    },

    '/products/deleted': {
      get: {
        tags: ['Products'],
        summary: 'Listar produtos excluídos',
        description: 'Acesso exclusivo para ADMIN. Rota em revisão.',

        responses: responses(200, 'Produtos excluídos encontrados', {
          ...adminErrors
        })
      }
    },

    '/products/{id}/restore': {
      patch: {
        tags: ['Products'],
        summary: 'Restaurar produto excluído',
        description: 'Acesso exclusivo para ADMIN. Rota em revisão.',
        parameters: [idParameter],

        responses: responses(200, 'Produto restaurado', {
          ...adminErrors
        })
      }
    }
  }
};

export default swaggerDocument;
