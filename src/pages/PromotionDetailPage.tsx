import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Promotion } from '../types/index.ts';
import { getPromotionById } from '../api/mockApi.ts';
import { useData } from '../context/DataContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import PromotionForm from '../components/PromotionForm.tsx';

export default function PromotionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can } = useAuth();
  const { updatePromotion, deletePromotion } = useData();

  const [promotion, setPromotion] = useState<Promotion | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const promo = await getPromotionById(id!);
      setPromotion(promo ?? null);
      setLoading(false);
    })();
  }, [id]);

  const handleUpdate = async (data: Omit<Promotion, 'id'>) => {
    setSubmitting(true);
    const updated = await updatePromotion(id!, data);
    if (updated) {
      setPromotion(updated);
      setEditing(false);
    }
    setSubmitting(false);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete promotion "${promotion?.name}"?`)) return;
    await deletePromotion(id!);
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!promotion) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Promotion not found.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          Back to list
        </button>
      </div>
    );
  }

  const isReadOnly = !can('edit') || !editing;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <button
            onClick={() => navigate('/')}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-flex items-center gap-1"
          >
            ← Back to list
          </button>
          <h2 className="text-2xl font-bold text-gray-800">{promotion.name}</h2>
        </div>
        <div className="flex items-center gap-2">
          {can('edit') && !editing && (
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition"
            >
              Edit
            </button>
          )}
          {can('delete') && (
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <PromotionForm
          key={editing ? 'edit' : 'view'}
          initial={promotion}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
          readOnly={isReadOnly}
          submitting={submitting}
        />
      </div>
    </div>
  );
}
