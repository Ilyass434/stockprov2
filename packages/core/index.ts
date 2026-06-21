// ---------------------------------------------------------------------------
// Result type — functional error handling without exceptions
// ---------------------------------------------------------------------------

export type Ok<T> = { ok: true; value: T }
export type Err<E> = { ok: false; error: E }
export type Result<T, E = AppError> = Ok<T> | Err<E>

export function ok<T>(value: T): Ok<T> {
  return { ok: true, value }
}

export function err<E>(error: E): Err<E> {
  return { ok: false, error }
}

// ---------------------------------------------------------------------------
// Domain errors
// ---------------------------------------------------------------------------

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 400,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class NotFoundError extends AppError {
  constructor(entity: string, id?: string) {
    super(
      id ? `${entity} introuvable (id: ${id})` : `${entity} introuvable`,
      'NOT_FOUND',
      404,
    )
    this.name = 'NotFoundError'
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Non autorisé') {
    super(message, 'UNAUTHORIZED', 401)
    this.name = 'UnauthorizedError'
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Accès refusé') {
    super(message, 'FORBIDDEN', 403)
    this.name = 'ForbiddenError'
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 422)
    this.name = 'ValidationError'
  }
}

export class PlanLimitError extends AppError {
  constructor(limit: string) {
    super(
      `Limite du plan atteinte : ${limit}. Upgradez votre abonnement pour continuer.`,
      'PLAN_LIMIT',
      403,
    )
    this.name = 'PlanLimitError'
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 'CONFLICT', 409)
    this.name = 'ConflictError'
  }
}

// ---------------------------------------------------------------------------
// Shared Zod schemas
// ---------------------------------------------------------------------------

export { z } from 'zod'

import { z } from 'zod'

// Auth
export const registerSchema = z.object({
  name: z.string().min(2, 'Minimum 2 caractères').max(100),
  email: z.string().email('Email invalide'),
  password: z
    .string()
    .min(8, 'Minimum 8 caractères')
    .regex(/[A-Z]/, 'Au moins 1 majuscule')
    .regex(/[0-9]/, 'Au moins 1 chiffre'),
  companyName: z.string().min(2, 'Minimum 2 caractères').max(200),
})

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Email invalide'),
})

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z
    .string()
    .min(8, 'Minimum 8 caractères')
    .regex(/[A-Z]/, 'Au moins 1 majuscule')
    .regex(/[0-9]/, 'Au moins 1 chiffre'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>

// Pagination
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
})

export type PaginationInput = z.infer<typeof paginationSchema>

// Product
export const TVA_RATES = [0, 7, 10, 14, 20] as const
export type TvaRate = (typeof TVA_RATES)[number]

export const productSchema = z.object({
  name: z.string().min(1).max(200),
  sku: z.string().min(1).max(100),
  description: z.string().max(2000).optional(),
  categoryId: z.string().cuid().optional(),
  supplierId: z.string().cuid().optional(),
  barcode: z.string().max(100).optional(),
  unitPrice: z.number().int().nonnegative(),
  purchasePrice: z.number().int().nonnegative(),
  tvaRate: z.enum(['0', '7', '10', '14', '20']),
  unit: z.string().max(20).default('unité'),
  minStock: z.number().int().nonnegative().default(0),
  storeId: z.string().cuid(),
})

export type ProductInput = z.infer<typeof productSchema>

// Shared UUID/CUID validator
export const idSchema = z.string().cuid()

// Category
export const categorySchema = z.object({
  name: z.string().min(1, 'Nom requis').max(100, 'Maximum 100 caractères'),
})
export type CategoryInput = z.infer<typeof categorySchema>

// Supplier
export const supplierSchema = z.object({
  name: z.string().min(1, 'Nom requis').max(200),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  phone: z.string().max(20).optional(),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  ice: z
    .string()
    .regex(/^\d{15}$/, 'ICE : 15 chiffres exactement')
    .optional()
    .or(z.literal('')),
  notes: z.string().max(2000).optional(),
})
export type SupplierInput = z.infer<typeof supplierSchema>
