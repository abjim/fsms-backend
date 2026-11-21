import { Request, Response } from 'express';

const notFound = (req: Request, res: Response) => {
  const errorDetails = [
    {
      path: req.originalUrl,
      message: 'Your requested path is not found',
    },
  ];

  res.status(404).json({
    success: false,
    statusCode: 404,
    message: 'API Not Found',
    errors: errorDetails,
    errorDetails,
  });
};

export default notFound;
