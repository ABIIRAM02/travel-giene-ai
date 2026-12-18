
import { AppError } from "./app-error";

export class InsufficientError extends AppError {
  constructor(message: string) {
    super(message, 402);
  }
}
