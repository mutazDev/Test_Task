import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Promotion } from '../types/index.ts';
import { useData } from '../context/DataContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import PromotionForm from '../components/PromotionForm.tsx';

export default function PromotionCreatePage() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const { createPromotion } = useData();
  const [submitting, setSubmitting] = useState(false);

  if (!can('create')) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">You don't have permission to create promotions.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          Back to list
        </button>
      </div>
    );
  }

  const handleSubmit = async (data: Omit<Promotion, 'id'>) => {
    setSubmitting(true);
    const promo = await createPromotion(data);
    setSubmitting(false);
    navigate(`/promotions/${promo.id}`);
  };

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() => navigate('/')}
          className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-flex items-center gap-1"
        >
          ← Back to list
        </button>
        <h2 className="text-2xl font-bold text-gray-800">Create Promotion</h2>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <PromotionForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/')}
          submitting={submitting}
        />
      </div>
    </div>
  );
}
