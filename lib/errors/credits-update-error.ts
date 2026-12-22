
import { AppError } from "./app-error";

export class CreditsUpdateError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}
