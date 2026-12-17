import { Response, Request } from 'express';
import { StatusCodes } from 'http-status-codes';

export function health(_req: Request, res: Response) {
  res.status(StatusCodes.OK).send('Users service is health and Ok');
}
