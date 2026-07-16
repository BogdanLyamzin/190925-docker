export class HttpError extends Error{
    constructor(status, message) {
        super(message);
        this.message = message;
        this.status = 400;
    }
}