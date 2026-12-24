// Veri erişim katmanı: ekranların Supabase'e yaptığı tüm okuma/yazma çağrıları burada toplanır.
// Sorgular sitedeki (index.html) sorgularla aynıdır, böylece iki istemci aynı şema varsayımıyla çalışır.
// Sahiplik kontrolü burada yapılmaz; bunu veritabanındaki RLS politikaları (supabase/schema.sql) yapar.
// Her fonksiyon hata durumunda fırlatır; kullanıcıya gösterilecek mesajı ekranlar seçer.

import { supabase } from './supabase';

export type SessionSummary = { id: number; date: string; total: number };
/** Liste ekranlarının kullandığı liste adı ve alt ürünlerin toplam tutarı. */
export type ListSummary = { id: number; name: string; total: number };
/** Ürün adı, fiyatı, satın alma durumu, miktarı ve birimini tek yerde ifade eder. */
export type Item = { id: number; name: string; price: number; purchased: boolean; quantity: number; unit: 'adet' | 'kilo' };

// PostgREST numeric sütunları duruma göre sayı ya da metin olarak döndürebilir; toplamaya
// girmeden önce hep Number'a çevrilir.
/** PostgREST'ten gelen numeric değerleri toplamadan önce güvenli biçimde sayıya dönüştürür. */
const sumPrices = (rows: { price: number | string }[]): number =>
  rows.reduce((sum, r) => sum + Number(r.price), 0);

/** Supabase satırını mobil ekranların beklediği kesin fiyat, miktar ve birim tiplerine dönüştürür. */
const toItem = (r: { id: number; name: string; price: number | string; purchased?: boolean; quantity?: number | string; unit?: 'adet' | 'kilo' }): Item => ({
  id: r.id,
  name: r.name,
  price: Number(r.price),
  purchased: Boolean(r.purchased),
  quantity: r.quantity == null ? 1 : Number(r.quantity),
  unit: r.unit === 'kilo' ? 'kilo' : 'adet',
});

/* --- Alışverişlerim (shopping_sessions) --- */

/** Alışverişleri yeniden eskiye, her birinin altındaki tüm ürünlerin toplamıyla getirir. */
export async function fetchSessions(): Promise<SessionSummary[]> {
  // Toplamı tek istekte hesaplamak için iç içe seçim: session > lists > items(price).
  const { data, error } = await supabase
    .from('shopping_sessions')
    .select('id,date,lists(items(price))')
    .order('date', { ascending: false });
  if (error) throw error;
  return data.map((s) => ({
    id: s.id,
    date: s.date,
    total: s.lists.reduce((sum, l) => sum + sumPrices(l.items), 0),
  }));
}

export async function createSession(date: string): Promise<void> {
// createSession: Veritabanı auth.uid() default'u nedeniyle yalnızca tarih göndererek oturum açar.
  // user_id gönderilmez: veritabanında varsayılanı auth.uid().
  const { error } = await supabase.from('shopping_sessions').insert({ date });
  if (error) throw error;
}

export async function updateSessionDate(id: number, date: string): Promise<void> {
// updateSessionDate: Belirtilen alışverişin tarih alanını günceller.
  const { error } = await supabase.from('shopping_sessions').update({ date }).eq('id', id);
  if (error) throw error;
}

/** Alt listeler ve ürünler veritabanındaki "on delete cascade" ile birlikte silinir. */
export async function deleteSession(id: number): Promise<void> {
// deleteSession: Cascade ilişkiler nedeniyle alt listeleri ve ürünleri birlikte siler.
  const { error } = await supabase.from('shopping_sessions').delete().eq('id', id);
  if (error) throw error;
}

/* --- Listelerim (lists) --- */

/** Bir alışverişin listelerini, oluşturulma sırasıyla ve her listenin toplamıyla getirir. */
export async function fetchLists(sessionId: number): Promise<ListSummary[]> {
  const { data, error } = await supabase
    .from('lists')
    .select('id,name,items(price)')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data.map((l) => ({ id: l.id, name: l.name, total: sumPrices(l.items) }));
}

export async function createList(sessionId: number, name: string): Promise<void> {
// createList: Adı ve üst alışveriş kimliğini kullanarak yeni liste oluşturur.
  const { error } = await supabase.from('lists').insert({ session_id: sessionId, name });
  if (error) throw error;
}

export async function renameList(id: number, name: string): Promise<void> {
// renameList: Liste kaydının yalnızca adını günceller.
  const { error } = await supabase.from('lists').update({ name }).eq('id', id);
  if (error) throw error;
}

export async function deleteList(id: number): Promise<void> {
// deleteList: Listeyi siler; Supabase cascade ile içindeki ürünleri kaldırır.
  const { error } = await supabase.from('lists').delete().eq('id', id);
  if (error) throw error;
}

/* --- Ürünler (items) --- */

/** Ürünleri eklenme sırasıyla getirir (sitede de id'ye göre sıralanır). */
export async function fetchItems(listId: number): Promise<Item[]> {
// fetchItems: Ürünleri eklenme sırasına göre satın alma/miktar/birim alanlarıyla getirir.
  const { data, error } = await supabase
    .from('items')
    .select('id,name,price,purchased,quantity,unit')
    .eq('list_id', listId)
    .order('id', { ascending: true });
  if (error) throw error;
  return data.map(toItem);
}

/**
 * Ürünü ekler ve veritabanındaki halini döndürür. Ekran listeyi yeniden çekmek yerine bu satırı
 * yerel listeye ekler; sitedeki davranışın aynısı, gereksiz bir ağ isteğini önler.
 */
export async function createItem(listId: number, name: string, price: number, quantity = 1, unit: 'adet' | 'kilo' = 'adet'): Promise<Item> {
// createItem: Yeni ürünü mevcut varsayılanlarıyla birlikte ekleyip oluşturulan satırı döndürür.
  const { data, error } = await supabase
    .from('items')
    .insert({ name, price, quantity, unit, list_id: listId })
    .select('id,name,price,purchased,quantity,unit')
    .single();
  if (error) throw error;
  return toItem(data);
}

export async function updateItem(id: number, name: string, price: number, quantity = 1, unit: 'adet' | 'kilo' = 'adet'): Promise<Item> {
// updateItem: Ürünün adını, fiyatını, miktarını ve birimini tek kayıtta günceller.
  const { data, error } = await supabase
    .from('items')
    .update({ name, price, quantity, unit })
    .eq('id', id)
    .select('id,name,price,purchased,quantity,unit')
    .single();
  if (error) throw error;
  return toItem(data);
}

export async function deleteItem(id: number): Promise<void> {
// deleteItem: Belirtilen ürün satırını veritabanından kaldırır.
  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) throw error;
}
