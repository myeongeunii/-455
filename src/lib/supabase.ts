import { createClient, type RealtimeChannel } from '@supabase/supabase-js';
import type { CreateListingPayload, Listing } from '../types/app';

const SUPABASE_URL = 'https://oactdukfbpxzgzpehsph.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_lMWsW1dJQPUPpTmtYUiUIg_z9FCo88-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface SupabaseFetchResult {
  data: Listing[];
  error: {
    code?: string;
    message: string;
    isPermissionError: boolean;
  } | null;
}

export interface SupabaseInsertResult {
  data: Listing | null;
  error: {
    code?: string;
    message: string;
    isPermissionError: boolean;
  } | null;
}

export async function fetchListings(): Promise<SupabaseFetchResult> {
  const { data, error } = await supabase
    .from('listings')
    .select(
      'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    const isPermissionError =
      error.code === '42501' ||
      error.message.toLowerCase().includes('permission denied') ||
      error.message.toLowerCase().includes('row-level security');
    return {
      data: [],
      error: {
        code: error.code,
        message: error.message,
        isPermissionError,
      },
    };
  }

  return {
    data: (data ?? []) as Listing[],
    error: null,
  };
}

export async function createListing(
  payload: CreateListingPayload
): Promise<SupabaseInsertResult> {
  const { data, error } = await supabase
    .from('listings')
    .insert([
      {
        title: payload.title.trim(),
        price_krw: Math.max(0, Math.round(payload.price_krw)),
        category: payload.category,
        seller_name: payload.seller_name.trim(),
        campus_zone: payload.campus_zone,
        urgency_badge: payload.urgency_badge?.trim() || null,
        image_url: payload.image_url?.trim() || null,
      },
    ])
    .select(
      'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at'
    )
    .single();

  if (error) {
    const isPermissionError =
      error.code === '42501' ||
      error.message.toLowerCase().includes('permission denied') ||
      error.message.toLowerCase().includes('row-level security');
    return {
      data: null,
      error: {
        code: error.code,
        message: error.message,
        isPermissionError,
      },
    };
  }

  return {
    data: data as Listing,
    error: null,
  };
}

export function subscribeToListings(
  onInsert: (listing: Listing) => void,
  onChange: () => void
): RealtimeChannel {
  const channel = supabase
    .channel('public:listings-realtime')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'listings',
      },
      (payload) => {
        if (payload.new) {
          onInsert(payload.new as Listing);
        } else {
          onChange();
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'listings',
      },
      () => onChange()
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'listings',
      },
      () => onChange()
    )
    .subscribe();

  return channel;
}

export function formatKrw(price: number): string {
  const safePrice = Number.isFinite(price) ? price : 0;
  return `${new Intl.NumberFormat('ko-KR').format(safePrice)}원`;
}

export function formatRelativeTime(isoDate: string): string {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return '방금 전';

  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay}일 전`;
  return new Date(isoDate).toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

export const SUPABASE_SQL_FIX = `GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT ON public.listings TO anon, authenticated;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read listings"
  ON public.listings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert listings"
  ON public.listings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);`;
