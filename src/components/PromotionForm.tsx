import { useState, useCallback } from 'react';
import type { Promotion, DiscountType, AppliesTo, DurationType } from '../types/index.ts';
import { searchCategories, searchProducts } from '../api/mockApi.ts';
import AsyncSearchSelect from './AsyncSearchSelect.tsx';

interface PromotionFormProps {
  initial?: Promotion;
  onSubmit: (data: Omit<Promotion, 'id'>) => void;
  onCancel: () => void;
  readOnly?: boolean;
  submitting?: boolean;
}

function generatePromoCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export default function PromotionForm({
  initial,
  onSubmit,
  onCancel,
  readOnly = false,
  submitting = false,
}: PromotionFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [discountType, setDiscountType] = useState<DiscountType>(initial?.discountType ?? 'percent');
  const [discountValue, setDiscountValue] = useState<number>(initial?.discountValue ?? 0);
  const [giftDescription, setGiftDescription] = useState(initial?.giftDescription ?? '');
  const [appliesTo, setAppliesTo] = useState<AppliesTo>(initial?.appliesTo ?? 'all');
  const [appliesToIds, setAppliesToIds] = useState<string[]>(initial?.appliesToIds ?? []);
  const [durationType, setDurationType] = useState<DurationType>(initial?.durationType ?? 'unlimited');
  const [startDate, setStartDate] = useState(initial?.startDate?.slice(0, 16) ?? '');
  const [endDate, setEndDate] = useState(initial?.endDate?.slice(0, 16) ?? '');
  const [minOrderAmount, setMinOrderAmount] = useState<number | ''>(initial?.minOrderAmount ?? '');
  const [maxUses, setMaxUses] = useState<number | ''>(initial?.maxUses ?? '');
  const [promoCode, setPromoCode] = useState(initial?.promoCode ?? '');
  const [autoCode, setAutoCode] = useState(!initial);
  const [active, setActive] = useState(initial?.active ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const searchCategoriesWrapped = useCallback(
    async (q: string) => {
      const cats = await searchCategories(q);
      return cats.map((c) => ({ id: c.id, label: c.name }));
    },
    [],
  );

  const searchProductsWrapped = useCallback(
    async (q: string) => {
      const prods = await searchProducts(q);
      return prods.map((p) => ({ id: p.id, label: `${p.name} ($${p.price})` }));
    },
    [],
  );

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!discountType) e.discountType = 'Discount type is required';
    if (discountType !== 'gift' && (!discountValue || discountValue <= 0))
      e.discountValue = 'Value must be greater than 0';
    if (discountType === 'gift' && !giftDescription.trim())
      e.giftDescription = 'Gift description is required';
    if (appliesTo !== 'all' && appliesToIds.length === 0)
      e.appliesToIds = `Select at least one ${appliesTo === 'categories' ? 'category' : 'product'}`;
    if (durationType === 'dateRange' && (!startDate || !endDate))
      e.dates = 'Both start and end dates are required';
    if (durationType === 'dateRange' && startDate && endDate && startDate >= endDate)
      e.dates = 'End date must be after start date';
    if (!promoCode.trim()) e.promoCode = 'Promo code is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly || !validate()) return;
    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      discountType,
      discountValue: discountType !== 'gift' ? discountValue : undefined,
      giftDescription: discountType === 'gift' ? giftDescription.trim() : undefined,
      appliesTo,
      appliesToIds: appliesTo !== 'all' ? appliesToIds : undefined,
      durationType,
      startDate: durationType === 'dateRange' ? new Date(startDate).toISOString() : undefined,
      endDate: durationType === 'dateRange' ? new Date(endDate).toISOString() : undefined,
      minOrderAmount: minOrderAmount !== '' ? minOrderAmount : undefined,
      maxUses: maxUses !== '' ? maxUses : undefined,
      promoCode: promoCode.trim(),
      active,
    });
  };

  const handleAutoGenerate = () => {
    setAutoCode(true);
    setPromoCode(generatePromoCode());
  };

  const fieldClass =
    'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={readOnly}
          className={fieldClass}
        />
        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={readOnly}
          rows={3}
          className={fieldClass}
        />
      </div>

      {/* Discount Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Discount Type *</label>
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as DiscountType)}
          disabled={readOnly}
          className={fieldClass}
        >
          <option value="percent">Percent</option>
          <option value="fixed">Fixed</option>
          <option value="gift">Gift</option>
        </select>
        {errors.discountType && <p className="text-red-500 text-xs mt-1">{errors.discountType}</p>}
      </div>

      {/* Value / Gift Description */}
      {discountType !== 'gift' ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Discount Value {discountType === 'percent' ? '(%)' : '($)'} *
          </label>
          <input
            type="number"
            min={0}
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
            disabled={readOnly}
            className={fieldClass}
          />
          {errors.discountValue && (
            <p className="text-red-500 text-xs mt-1">{errors.discountValue}</p>
          )}
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Gift Description *
          </label>
          <input
            type="text"
            value={giftDescription}
            onChange={(e) => setGiftDescription(e.target.value)}
            disabled={readOnly}
            className={fieldClass}
          />
          {errors.giftDescription && (
            <p className="text-red-500 text-xs mt-1">{errors.giftDescription}</p>
          )}
        </div>
      )}

      {/* Applies To */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Applies To *</label>
        <select
          value={appliesTo}
          onChange={(e) => {
            setAppliesTo(e.target.value as AppliesTo);
            setAppliesToIds([]);
          }}
          disabled={readOnly}
          className={fieldClass}
        >
          <option value="all">All</option>
          <option value="categories">Categories</option>
          <option value="products">Products</option>
        </select>
      </div>

      {/* Category / Product Selection */}
      {appliesTo === 'categories' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Categories *
          </label>
          <AsyncSearchSelect
            selected={appliesToIds}
            onChange={setAppliesToIds}
            searchFn={searchCategoriesWrapped}
            placeholder="Search categories..."
            disabled={readOnly}
          />
          {errors.appliesToIds && (
            <p className="text-red-500 text-xs mt-1">{errors.appliesToIds}</p>
          )}
        </div>
      )}

      {appliesTo === 'products' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Products *
          </label>
          <AsyncSearchSelect
            selected={appliesToIds}
            onChange={setAppliesToIds}
            searchFn={searchProductsWrapped}
            placeholder="Search products..."
            disabled={readOnly}
          />
          {errors.appliesToIds && (
            <p className="text-red-500 text-xs mt-1">{errors.appliesToIds}</p>
          )}
        </div>
      )}

      {/* Duration */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="radio"
              name="durationType"
              value="unlimited"
              checked={durationType === 'unlimited'}
              onChange={() => setDurationType('unlimited')}
              disabled={readOnly}
              className="text-indigo-600"
            />
            Unlimited
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="radio"
              name="durationType"
              value="dateRange"
              checked={durationType === 'dateRange'}
              onChange={() => setDurationType('dateRange')}
              disabled={readOnly}
              className="text-indigo-600"
            />
            Date Range
          </label>
        </div>
      </div>

      {durationType === 'dateRange' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={readOnly}
              className={fieldClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={readOnly}
              className={fieldClass}
            />
          </div>
          {errors.dates && <p className="text-red-500 text-xs mt-1 col-span-full">{errors.dates}</p>}
        </div>
      )}

      {/* Min Order Amount */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Minimum Order Amount ($)
        </label>
        <input
          type="number"
          min={0}
          value={minOrderAmount}
          onChange={(e) => setMinOrderAmount(e.target.value ? Number(e.target.value) : '')}
          disabled={readOnly}
          className={fieldClass}
        />
      </div>

      {/* Max Uses */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Maximum Number of Uses
        </label>
        <input
          type="number"
          min={0}
          value={maxUses}
          onChange={(e) => setMaxUses(e.target.value ? Number(e.target.value) : '')}
          disabled={readOnly}
          className={fieldClass}
        />
      </div>

      {/* Promo Code */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Promo Code *</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={promoCode}
            onChange={(e) => {
              setAutoCode(false);
              setPromoCode(e.target.value.toUpperCase());
            }}
            disabled={readOnly}
            className={`flex-1 ${fieldClass}`}
          />
          {!readOnly && (
            <button
              type="button"
              onClick={handleAutoGenerate}
              className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition whitespace-nowrap"
            >
              Auto-generate
            </button>
          )}
        </div>
        {errors.promoCode && <p className="text-red-500 text-xs mt-1">{errors.promoCode}</p>}
      </div>

      {/* Active Toggle */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700">Active</label>
        <button
          type="button"
          role="switch"
          aria-checked={active}
          onClick={() => !readOnly && setActive(!active)}
          disabled={readOnly}
          className={`relative w-11 h-6 rounded-full transition ${
            active ? 'bg-indigo-600' : 'bg-gray-300'
          } ${readOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
              active ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Actions */}
      {!readOnly && (
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50"
          >
            {submitting ? 'Saving...' : initial ? 'Update Promotion' : 'Create Promotion'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition"
          >
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}
