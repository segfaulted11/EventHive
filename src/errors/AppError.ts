type ErrorDetail = {
  field: string;
  message: string;
};

class AppError extends Error {
  public statusCode: number;
  public errors?: ErrorDetail[];

  constructor(
    statusCode: number,
    message: string,
    errors?: ErrorDetail[]
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;

    // Maintain the correct prototype chain
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export default AppError;
