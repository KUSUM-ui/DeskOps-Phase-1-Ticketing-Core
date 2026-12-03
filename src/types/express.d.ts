declare global {
  namespace Express {
    interface User {
      id: string;
      organisationId: string;
      role: string;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};