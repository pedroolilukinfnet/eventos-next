import { NextResponse } from "next/server";

export class HttpError extends Error {
  constructor(status, message, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function errorResponse(error) {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: error.message, fieldErrors: error.fieldErrors },
      { status: error.status },
    );
  }

  console.error(error);
  return NextResponse.json(
    { error: "Erro interno no servidor. Tente novamente." },
    { status: 500 },
  );
}
