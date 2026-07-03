// Thrown by routes for known, client-facing failures. The error handler maps
// `status` to the HTTP status code and returns { error: message }.
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
