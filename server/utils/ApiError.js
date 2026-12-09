/** Error with an HTTP status code, turned into JSON by the error middleware. */
export default class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
