import { NextResponse } from "next/server";
import { ApiResponse, PaginatedResponse, PaginationMeta } from "../types/api.types";

export function sendSuccess<T>(data: T, message?: string, statusCode = 200) {
  const payload: ApiResponse<T> = {
    success: true,
    data,
    message,
    statusCode,
  };
  return NextResponse.json(payload, { status: statusCode });
}

export function sendPaginated<T>(data: T[], pagination: PaginationMeta, message?: string, statusCode = 200) {
  const payload: PaginatedResponse<T> = {
    success: true,
    data,
    pagination,
    message,
    statusCode,
  };
  return NextResponse.json(payload, { status: statusCode });
}

export function sendError(error: string, statusCode = 400) {
  const payload: ApiResponse = {
    success: false,
    error,
    statusCode,
  };
  return NextResponse.json(payload, { status: statusCode });
}
