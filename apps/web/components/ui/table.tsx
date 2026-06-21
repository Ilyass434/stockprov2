'use client'

import { useState } from 'react'
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './button'

export interface Column<T> {
  id: string
  header: string
  render: (row: T) => React.ReactNode
  sortable?: boolean
  width?: string
  align?: 'left' | 'right' | 'center'
}

interface DataTableProps<T extends { id: string }> {
  data: T[]
  columns: Column<T>[]
  pagination?: {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
  }
  isLoading?: boolean
  emptyText?: string
  emptyIcon?: React.ReactNode
  className?: string
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  pagination,
  isLoading,
  emptyText = 'Aucune donnée à afficher',
  emptyIcon,
  className,
}: DataTableProps<T>) {
  const [sortId, setSortId] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  function handleSort(colId: string) {
    if (sortId === colId) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortId(colId)
      setSortDir('asc')
    }
  }

  const totalPages = pagination ? Math.ceil(pagination.total / pagination.pageSize) : 1
  const startItem = pagination ? (pagination.page - 1) * pagination.pageSize + 1 : 1
  const endItem = pagination
    ? Math.min(pagination.page * pagination.pageSize, pagination.total)
    : data.length

  const pageNumbers = buildPageNumbers(pagination?.page ?? 1, totalPages)

  return (
    <div className={cn('w-full', className)}>
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-full">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={cn(
                    'px-3 py-2.5 text-xs font-semibold uppercase tracking-wide',
                    'text-slate-500 dark:text-slate-400 whitespace-nowrap',
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                    col.sortable && 'cursor-pointer select-none hover:text-slate-800 dark:hover:text-slate-200',
                  )}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={col.sortable ? () => handleSort(col.id) : undefined}
                >
                  <div
                    className={cn(
                      'inline-flex items-center gap-1',
                      col.align === 'right' && 'flex-row-reverse',
                    )}
                  >
                    {col.header}
                    {col.sortable && (
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                        {sortId === col.id ? (
                          sortDir === 'asc' ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )
                        ) : (
                          <ChevronsUpDown className="w-3 h-3" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr
                  key={i}
                  className={cn(
                    'border-b border-slate-50 dark:border-slate-800/50',
                    i % 2 === 1 && 'bg-slate-50/50 dark:bg-slate-800/10',
                  )}
                >
                  {columns.map((col) => (
                    <td key={col.id} className="px-3 py-3">
                      <div
                        className="h-4 rounded skeleton"
                        style={{ width: `${55 + (i * 17) % 35}%` }}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    {emptyIcon && (
                      <div className="text-slate-300 dark:text-slate-600">{emptyIcon}</div>
                    )}
                    <p className="text-sm text-slate-400 dark:text-slate-600">{emptyText}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr
                  key={row.id}
                  className={cn(
                    'h-10 border-b border-slate-50 dark:border-slate-800/50',
                    'hover:bg-slate-100/70 dark:hover:bg-slate-800/40',
                    'transition-colors duration-100',
                    i % 2 === 1 && 'bg-slate-50/50 dark:bg-slate-800/10',
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={cn(
                        'px-3 py-2 text-sm text-slate-600 dark:text-slate-300',
                        col.align === 'right' && 'text-right',
                        col.align === 'center' && 'text-center',
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.total > 0 && (
        <div className="flex items-center justify-between mt-3 px-1">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Affichage de{' '}
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {startItem}–{endItem}
            </span>{' '}
            sur{' '}
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {pagination.total}
            </span>{' '}
            résultats
          </p>

          <nav className="flex items-center gap-1" aria-label="Pagination">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              aria-label="Page précédente"
              className="w-8 h-8 p-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            {pageNumbers.map((p, idx) =>
              p === '…' ? (
                <span key={`ellipsis-${idx}`} className="w-8 text-center text-xs text-slate-400">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => pagination.onPageChange(p as number)}
                  className={cn(
                    'w-8 h-8 text-xs rounded-md transition-colors duration-150',
                    p === pagination.page
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
                  )}
                  aria-current={p === pagination.page ? 'page' : undefined}
                >
                  {p}
                </button>
              )
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page >= totalPages}
              aria-label="Page suivante"
              className="w-8 h-8 p-0"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </nav>
        </div>
      )}
    </div>
  )
}

function buildPageNumbers(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages: (number | '…')[] = []

  if (current <= 4) {
    pages.push(1, 2, 3, 4, 5, '…', total)
  } else if (current >= total - 3) {
    pages.push(1, '…', total - 4, total - 3, total - 2, total - 1, total)
  } else {
    pages.push(1, '…', current - 1, current, current + 1, '…', total)
  }

  return pages
}
