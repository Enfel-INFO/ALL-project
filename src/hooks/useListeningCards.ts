// src/hooks/useListeningCards.ts
"use client";
import { useEffect, useState, useCallback } from 'react';
import { ListeningCard, ListeningCardFormData } from '@/types/listeningCards';

export function useListeningCards(courseId?: string, moduleId?: string) {
  const [cards, setCards]     = useState<ListeningCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const fetchCards = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ course_id: courseId });
      if (moduleId) params.set('module_id', moduleId);
      const res = await fetch(`/api/listening-cards?${params}`);
      const data = await res.json();
      if (data.success) setCards(data.cards);
      else setError(data.message);
    } catch { setError('Failed to load cards'); }
    finally { setLoading(false); }
  }, [courseId, moduleId]);

  useEffect(() => { fetchCards(); }, [fetchCards]);

  const createCard = async (form: ListeningCardFormData): Promise<string | null> => {
    const res  = await fetch('/api/listening-cards', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data = await res.json();
    if (data.success) { await fetchCards(); return data.insertId; }
    setError(data.message);
    return null;
  };

  const updateCard = async (id: string, changes: Partial<ListeningCardFormData>) => {
    await fetch(`/api/listening-cards/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(changes) });
    await fetchCards();
  };

  const deleteCard = async (id: string) => {
    await fetch(`/api/listening-cards/${id}`, { method: 'DELETE' });
    await fetchCards();
  };

  return { cards, loading, error, fetchCards, createCard, updateCard, deleteCard };
}
