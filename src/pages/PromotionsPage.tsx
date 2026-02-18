import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import type { Promotion } from '../types/index.ts';
import { useData } from '../context/DataContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import BulkActionsBar from '../components/BulkActionsBar.tsx';
import RoleGuard from '../components/RoleGuard.tsx';

export default function PromotionsPage() {
  const { promotions, togglePromotion, deletePromotion, bulkToggle, loading } = useData();
  const { can } = useAuth();
  const navigate = useNavigate();

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [appliesToFilter, setAppliesToFilter] = useState('');
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [bulkLoading, setBulkLoading] = useState(false);

  const filteredData = useMemo(() => {
    let data = promotions;
    if (typeFilter) data = data.filter((p) => p.discountType === typeFilter);
    if (statusFilter) data = data.filter((p) => (statusFilter === 'active' ? p.active : !p.active));
    if (appliesToFilter) data = data.filter((p) => p.appliesTo === appliesToFilter);
    return data;
  }, [promotions, typeFilter, statusFilter, appliesToFilter]);

  const columns = useMemo<ColumnDef<Promotion, unknown>[]>(() => {
    const cols: ColumnDef<Promotion, unknown>[] = [];

    if (can('bulkAction')) {
      cols.push({
        id: 'select',
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllPageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
            className="rounded"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
            className="rounded"
          />
        ),
        size: 40,
        enableSorting: false,
      });
    }

    cols.push(
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ getValue }) => (
          <span className="font-medium text-gray-900">{getValue() as string}</span>
        ),
      },
      {
        accessorKey: 'discountType',
        header: 'Type',
        cell: ({ getValue }) => {
          const t = getValue() as string;
          const colors: Record<string, string> = {
            percent: 'bg-blue-100 text-blue-700',
            fixed: 'bg-green-100 text-green-700',
            gift: 'bg-purple-100 text-purple-700',
          };
          return (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors[t] ?? ''}`}>
              {t}
            </span>
          );
        },
      },
      {
        id: 'value',
        header: 'Value',
        accessorFn: (row) =>
          row.discountType === 'gift'
            ? row.giftDescription ?? ''
            : row.discountType === 'percent'
              ? `${row.discountValue}%`
              : `$${row.discountValue}`,
      },
      {
        accessorKey: 'appliesTo',
        header: 'Applies To',
        cell: ({ getValue }) => <span className="capitalize">{getValue() as string}</span>,
      },
      {
        accessorKey: 'active',
        header: 'Status',
        cell: ({ getValue }) => {
          const active = getValue() as boolean;
          return (
            <span
              className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-green-500' : 'bg-gray-400'}`} />
              {active ? 'Active' : 'Inactive'}
            </span>
          );
        },
      },
      {
        accessorKey: 'promoCode',
        header: 'Code',
        cell: ({ getValue }) => (
          <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">
            {getValue() as string}
          </code>
        ),
      },
      {
        id: 'duration',
        header: 'Duration',
        accessorFn: (row) =>
          row.durationType === 'unlimited'
            ? 'Unlimited'
            : `${new Date(row.startDate!).toLocaleDateString()} - ${new Date(row.endDate!).toLocaleDateString()}`,
      },
    );

    if (can('edit')) {
      cols.push({
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => handleToggle(row.original.id)}
              className={`text-xs px-2 py-1 rounded transition ${
                row.original.active
                  ? 'text-red-600 hover:bg-red-50'
                  : 'text-green-600 hover:bg-green-50'
              }`}
            >
              {row.original.active ? 'Disable' : 'Enable'}
            </button>
            {can('delete') && (
              <button
                onClick={() => handleDelete(row.original.id, row.original.name)}
                className="text-xs px-2 py-1 rounded text-red-600 hover:bg-red-50 transition"
              >
                Delete
              </button>
            )}
          </div>
        ),
        enableSorting: false,
      });
    }

    return cols;
  }, [can]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting, globalFilter, rowSelection },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
    enableRowSelection: can('bulkAction'),
  });

  const handleToggle = useCallback(
    async (id: string) => {
      await togglePromotion(id);
    },
    [togglePromotion],
  );

  const handleDelete = useCallback(
    async (id: string, name: string) => {
      if (!window.confirm(`Delete promotion "${name}"?`)) return;
      await deletePromotion(id);
    },
    [deletePromotion],
  );

  const selectedIds = Object.keys(rowSelection)
    .filter((k) => rowSelection[k])
    .map((idx) => filteredData[Number(idx)]?.id)
    .filter(Boolean) as string[];

  const handleBulkAction = useCallback(
    async (active: boolean) => {
      if (!window.confirm(`${active ? 'Enable' : 'Disable'} ${selectedIds.length} promotions?`))
        return;
      setBulkLoading(true);
      await bulkToggle(selectedIds, active);
      setRowSelection({});
      setBulkLoading(false);
    },
    [selectedIds, bulkToggle],
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Promotions</h2>
        <RoleGuard permission="create">
          <button
            onClick={() => navigate('/promotions/new')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition"
          >
            + New Promotion
          </button>
        </RoleGuard>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Search by name or code..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Types</option>
            <option value="percent">Percent</option>
            <option value="fixed">Fixed</option>
            <option value="gift">Gift</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            value={appliesToFilter}
            onChange={(e) => setAppliesToFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Targets</option>
            <option value="all">All Products</option>
            <option value="categories">Categories</option>
            <option value="products">Products</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-gray-200 bg-gray-50">
                  {hg.headers.map((h) => (
                    <th
                      key={h.id}
                      onClick={h.column.getCanSort() ? h.column.getToggleSortingHandler() : undefined}
                      className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider ${
                        h.column.getCanSort() ? 'cursor-pointer select-none hover:text-gray-700' : ''
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {h.column.getIsSorted() === 'asc' && ' ↑'}
                        {h.column.getIsSorted() === 'desc' && ' ↓'}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    No promotions found.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => navigate(`/promotions/${row.original.id}`)}
                    className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 text-sm text-gray-600">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-sm text-gray-500">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} ({filteredData.length} total)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(table.getPageCount(), 7) }, (_, i) => {
              const pageCount = table.getPageCount();
              const current = table.getState().pagination.pageIndex;
              let pageIdx: number;
              if (pageCount <= 7) {
                pageIdx = i;
              } else if (current < 4) {
                pageIdx = i;
              } else if (current > pageCount - 5) {
                pageIdx = pageCount - 7 + i;
              } else {
                pageIdx = current - 3 + i;
              }
              return (
                <button
                  key={pageIdx}
                  onClick={() => table.setPageIndex(pageIdx)}
                  className={`w-8 h-8 text-sm rounded-lg transition ${
                    current === pageIdx
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  {pageIdx + 1}
                </button>
              );
            })}
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      <RoleGuard permission="bulkAction">
        <BulkActionsBar
          selectedCount={selectedIds.length}
          onEnable={() => handleBulkAction(true)}
          onDisable={() => handleBulkAction(false)}
          onClear={() => setRowSelection({})}
          loading={bulkLoading}
        />
      </RoleGuard>
    </div>
  );
}
