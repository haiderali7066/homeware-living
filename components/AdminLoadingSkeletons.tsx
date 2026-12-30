'use client';

import React from 'react';

function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-sm bg-surface-container-high/80 ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard data"
      className="flex flex-col gap-6"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-2.5"
          >
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-7 w-28" />
            <SkeletonBlock className="h-3 w-16" />
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-6 w-36" />
          <SkeletonBlock className="h-4 w-20" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-outline-variant">
              <tr>
                <th className="py-2 pr-4">
                  <SkeletonBlock className="h-3 w-12" />
                </th>
                <th className="py-2 pr-4">
                  <SkeletonBlock className="h-3 w-20" />
                </th>
                <th className="py-2 pr-4">
                  <SkeletonBlock className="h-3 w-16" />
                </th>
                <th className="py-2 pr-4">
                  <SkeletonBlock className="h-3 w-14" />
                </th>
                <th className="py-2 text-right">
                  <SkeletonBlock className="ml-auto h-3 w-12" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx}>
                  <td className="py-3 pr-4">
                    <SkeletonBlock className="h-4 w-16" />
                  </td>
                  <td className="py-3 pr-4">
                    <SkeletonBlock className="h-4 w-32" />
                  </td>
                  <td className="py-3 pr-4">
                    <SkeletonBlock className="h-4 w-28" />
                  </td>
                  <td className="py-3 pr-4">
                    <SkeletonBlock className="h-4 w-20" />
                  </td>
                  <td className="py-3 text-right">
                    <SkeletonBlock className="ml-auto h-4 w-20" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ProductsTableSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading products"
      className="flex flex-col gap-4"
    >
      <SkeletonBlock className="h-10 w-full max-w-md rounded-[10px]" />
      <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-outline-variant bg-surface-container-low">
            <tr>
              <th className="p-3">
                <SkeletonBlock className="h-3 w-20" />
              </th>
              <th className="p-3">
                <SkeletonBlock className="h-3 w-20" />
              </th>
              <th className="p-3">
                <SkeletonBlock className="h-3 w-14" />
              </th>
              <th className="p-3">
                <SkeletonBlock className="h-3 w-16" />
              </th>
              <th className="p-3">
                <SkeletonBlock className="h-3 w-20" />
              </th>
              <th className="p-3 text-right">
                <SkeletonBlock className="ml-auto h-3 w-14" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {Array.from({ length: 6 }).map((_, idx) => (
              <tr key={idx}>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <SkeletonBlock className="h-11 w-11 shrink-0 rounded-sm" />
                    <div className="flex flex-col gap-1.5">
                      <SkeletonBlock className="h-4 w-40" />
                      <SkeletonBlock className="h-3 w-24" />
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-28" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-16" />
                  <SkeletonBlock className="mt-1 h-3 w-12" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-20" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-3 w-24" />
                </td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <SkeletonBlock className="h-7 w-7 rounded-md" />
                    <SkeletonBlock className="h-7 w-7 rounded-md" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CategoriesSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading categories"
      className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
    >
      <div className="md:col-span-5 rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-4">
        <SkeletonBlock className="h-6 w-32" />
        <SkeletonBlock className="h-10 w-full rounded-[10px]" />
        <SkeletonBlock className="h-10 w-full rounded-[10px]" />
        <SkeletonBlock className="h-16 w-full rounded-[10px]" />
        <SkeletonBlock className="h-9 w-36 rounded-full" />
      </div>
      <div className="md:col-span-7 rounded-lg border border-outline-variant bg-surface divide-y divide-outline-variant">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 p-4"
          >
            <div className="flex flex-col gap-2 flex-1">
              <SkeletonBlock className="h-4 w-44" />
              <SkeletonBlock className="h-3 w-64 max-w-full" />
            </div>
            <div className="flex items-center gap-2">
              <SkeletonBlock className="h-7 w-7 rounded-md" />
              <SkeletonBlock className="h-7 w-7 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading orders"
      className="flex flex-col gap-5"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-outline-variant bg-surface p-4 flex flex-col gap-2"
          >
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-6 w-20" />
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <SkeletonBlock className="h-10 w-full md:max-w-sm rounded-[10px]" />
        <div className="flex items-center gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, idx) => (
            <SkeletonBlock key={idx} className="h-8 w-20 rounded-md" />
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
        <table className="w-full min-w-[780px] text-left">
          <thead className="border-b border-outline-variant bg-surface-container-low">
            <tr>
              <th className="p-3.5">
                <SkeletonBlock className="h-3 w-16" />
              </th>
              <th className="p-3.5">
                <SkeletonBlock className="h-3 w-24" />
              </th>
              <th className="p-3.5">
                <SkeletonBlock className="h-3 w-16" />
              </th>
              <th className="p-3.5">
                <SkeletonBlock className="h-3 w-20" />
              </th>
              <th className="p-3.5">
                <SkeletonBlock className="h-3 w-20" />
              </th>
              <th className="p-3.5 text-right">
                <SkeletonBlock className="ml-auto h-3 w-14" />
              </th>
              <th className="p-3.5 text-right">
                <SkeletonBlock className="ml-auto h-3 w-12" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {Array.from({ length: 6 }).map((_, idx) => (
              <tr key={idx}>
                <td className="p-3.5">
                  <SkeletonBlock className="h-4 w-16" />
                  <SkeletonBlock className="mt-1.5 h-3 w-20" />
                </td>
                <td className="p-3.5">
                  <SkeletonBlock className="h-4 w-32" />
                  <SkeletonBlock className="mt-1.5 h-3 w-24" />
                </td>
                <td className="p-3.5">
                  <div className="flex items-center gap-2.5">
                    <SkeletonBlock className="h-9 w-9 shrink-0 rounded-sm" />
                    <SkeletonBlock className="h-4 w-28" />
                  </div>
                </td>
                <td className="p-3.5">
                  <SkeletonBlock className="h-3 w-16 mb-1.5" />
                  <SkeletonBlock className="h-7 w-24 rounded-md" />
                </td>
                <td className="p-3.5">
                  <SkeletonBlock className="h-7 w-28 rounded-md" />
                </td>
                <td className="p-3.5 text-right">
                  <SkeletonBlock className="ml-auto h-4 w-20" />
                </td>
                <td className="p-3.5 text-right">
                  <SkeletonBlock className="ml-auto h-8 w-20 rounded-md" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CustomersSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading customers and inquiries"
      className="flex flex-col gap-6"
    >
      <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-outline-variant bg-surface-container-low">
            <tr>
              {Array.from({ length: 6 }).map((_, idx) => (
                <th key={idx} className="p-3">
                  <SkeletonBlock className="h-3 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {Array.from({ length: 5 }).map((_, idx) => (
              <tr key={idx}>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-32" />
                  <SkeletonBlock className="mt-1 h-3 w-40" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-24" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-20" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-10" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-16" />
                </td>
                <td className="p-3 text-right">
                  <SkeletonBlock className="ml-auto h-4 w-20" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-outline-variant bg-surface p-5 flex flex-col gap-4">
        <SkeletonBlock className="h-6 w-56" />
        <div className="divide-y divide-outline-variant">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="py-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-4">
                <SkeletonBlock className="h-4 w-48" />
                <SkeletonBlock className="h-3 w-24" />
              </div>
              <SkeletonBlock className="h-3 w-full max-w-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PaymentsSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading payments"
      className="flex flex-col gap-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-outline-variant bg-surface p-5 flex items-center justify-between gap-4"
          >
            <div className="flex flex-col gap-2 flex-1">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-3 w-56 max-w-full" />
            </div>
            <SkeletonBlock className="h-8 w-20 rounded-full shrink-0" />
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-outline-variant bg-surface-container-low">
            <tr>
              {Array.from({ length: 5 }).map((_, idx) => (
                <th key={idx} className="p-3">
                  <SkeletonBlock className="h-3 w-16" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {Array.from({ length: 5 }).map((_, idx) => (
              <tr key={idx}>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-16" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-20" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-28" />
                </td>
                <td className="p-3">
                  <SkeletonBlock className="h-4 w-16" />
                </td>
                <td className="p-3 text-right">
                  <SkeletonBlock className="ml-auto h-4 w-20" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SettingsFormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading settings"
      className="rounded-lg border border-outline-variant bg-surface p-6 max-w-2xl flex flex-col gap-5"
    >
      <SkeletonBlock className="h-6 w-48" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: fields }).map((_, idx) => (
          <div key={idx} className="flex flex-col gap-2">
            <SkeletonBlock className="h-3 w-28" />
            <SkeletonBlock className="h-10 w-full rounded-[10px]" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <SkeletonBlock className="h-3 w-24" />
        <SkeletonBlock className="h-16 w-full rounded-[10px]" />
      </div>
      <SkeletonBlock className="h-10 w-40 rounded-full" />
    </div>
  );
}
