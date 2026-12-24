# Uygulama Değişiklikleri - Satır Satır Döküm

Bu belge, bu çalışma oturumunda uygulamaya eklenen paylaşım, alınmış ürün durumu, miktar ve tür özellikleri ile bunların veritabanı gereksinimlerini ayrıntılı olarak kaydeder.

## Genel Durum

- Web uygulaması: `index.html`
- Mobil uygulama: `mobile/src/lib/api.ts` ve `mobile/src/screens/ItemsScreen.tsx`
- Veritabanı başlangıç şeması: `supabase/schema.sql`
- Mevcut veritabanı için güvenli güncelleme: `supabase/migrations/20261224_add_purchased_to_items.sql`
- Kullanıcı ve kurulum belgeleri: `README.md`
- Bu dökümün dosyası: `docs/IMPLEMENTATION_DOCUMENTATION.md`

## Değiştirilen Dosyaların Tam Listesi

| Dosya | Değişiklik türü | Değişen kapsam |
|---|---|---|
| `README.md` | Değiştirildi | Özellikler, depo yapısı, migration ön hazırlığı |
| `index.html` | Değiştirildi | Paylaşım düğmesi, alınmış ürün tıklaması, miktar/tür alanları |
| `mobile/src/lib/api.ts` | Değiştirildi | Supabase ürün tipine `purchased`, `quantity`, `unit` alanları eklendi |
| `mobile/src/screens/ItemsScreen.tsx` | Değiştirildi | Ürün ekleme/düzenleme ekranına miktar ve tür desteği eklendi |
| `supabase/migrations/20261224_add_purchased_to_items.sql` | Eklendi | Mevcut veritabanına satın alma, miktar ve tür alanlarını güvenli şekilde ekler |
| `supabase/schema.sql` | Değiştirildi | Yeni kurulumlarda üç alanı ve doğrulamalarını oluşturur |
| `docs/IMPLEMENTATION_DOCUMENTATION.md` | Eklendi | Tüm dosyaların satır satır değişiklik dökümünü tutar |

# Dosya 1: `README.md`

## Satır 8

- `Ürünlere miktar ve tür (Adet/Kilo) ekleme` maddesi eklendi.
- Miktar ve tür özellikleri kullanıcıya açıkça açıklanıyor.

## Satır 9

- `Ürüne dokunarak alındı durumunu işaretleme; durum Supabase'e kaydedilir ve siteyi başka cihazda açınca korunur` maddesi eklendi.
- Ürünün satın alma durumunun kalıcı olduğu ve cihazlar arasında veritabanı üzerinden eşitlendiği belgeleniyor.

## Satır 12

- `Ürün listesini paylaşım menüsünden Notlar'a gönderme (desteklenmeyen tarayıcılarda panoya kopyalama)` maddesi eklendi.
- Web Share API kullanımı ve fallback kopyalama davranışı açıklanıyor.

## Satırlar 21-22

- Eski tek satırlık `supabase/schema.sql` açıklaması iki satıra ayrıldı.
- `schema.sql` artık yalnızca ilk kurulum şeması olarak tanımlandı.
- Yeni `supabase/migrations/` dizini mevcut veritabanı güncellemeleri için ayrıldı.

## Satırlar 38-39

- Mevcut Supabase veritabanında migration çalıştırma talimatı eklendi.
- Dosyanın yolunu belirtiyor: `supabase/migrations/20261224_add_purchased_to_items.sql`.
- `schema.sql` dosyasının mevcut veritabanında tekrar çalıştırılmaması gerektiği açıkça yazıldı.
- Eski ürünlerin migration sonrası `purchased=false`, `quantity=1`, `unit='adet'` varsayılanlarını alacağı belirtiliyor.

# Dosya 2: `index.html`

## Satır 45-46

- `.f-quantity` CSS sınıfı eklendi.
- Miktar alanı en fazla yaklaşık 90 piksel genişlikte tutuluyor.
- `.f-unit` CSS sınıfı eklendi.
- Tür alanı en fazla yaklaşık 110 piksel genişlikte tutuluyor.

## Satır 53

- `.head-actions` sınıfı eklendi.
- Ürün sayısı pill'i ile paylaşım düğmesi başlık içinde yan yana sarılabilir.
- Mobil ekranlarda satır kaydırma destekleniyor.

## Satırlar 70-72

- `.item-toggle` sınıfı eklendi.
- Ürün adı ve fiyatı tek bir tıklanabilir alan haline getirildi.
- `.item-toggle:disabled` sınıfı devre dışı durumda opacity uygular.
- `.item-toggle.bought` satırı üstü çizili ve yarı saydam yapıyor.

## Satır 189

- Ürün ekleme formuna Miktar alanı eklendi.
- Alan `type='number'` kullanıyor.
- Varsayılan değer `1`.
- Minimum değer `0.001`.
- Adım değeri `0.001`.
- iOS'ta ondalık klavye `inputmode='decimal'` ile isteniyor.

## Satır 190

- Ürün ekleme formuna Tür alanı eklendi.
- `<select>` seçenekleri `adet` ve `kilo`.
- Varsayılan seçenek `adet`.
- Seçilen değer Supabase'e `unit` olarak gönderilecek.

## Satır 195

- Sepetim başlığı artık ürün sayısı ve paylaşım düğmesini aynı sağ blokta gösteriyor.
- `shareListBtn` düğmesi DOM'a bağlanıyor.

## Satırlar 231-233

- `parseQuantity` fonksiyonu eklendi.
- Virgül ve nokta ondalık ayırıcısı olarak kabul ediliyor.
- Sıfır ve negatif miktarlar `NaN` olarak reddediliyor.
- `fmtQuantity` fonksiyonu miktarı en fazla üç ondalık basamakla biçimlendiriyor.
- `fmtUnit` fonksiyonu yalnızca `kilo` birimini koruyor, diğer değerleri `adet` yapıyor.

## Satır 396

- Ürün yükleme sorgusu `purchased`, `quantity`, `unit` alanlarını da istiyor.
- Eski kayıtlar sütunlar migration ile default değer almış olacak.

## Satırlar 412-414

- Düzenleme modunda Miktar sayısal girdisi oluşturuluyor.
- Girdi mevcut miktarı gösteriyor.
- Eksik veya eski kayıtlar için varsayılan miktar `1`.
- Düzenleme modunda Tür açılır kutusu oluşturuluyor.
- Açılır kutunun `adet` veya `kilo` seçeneği mevcut değere göre varsayılan seçiliyor.

## Satır 416

- Düzenleme Kaydet düğmesi artık `saveEdit` fonksiyonuna miktar ve tür öğelerini de gönderiyor.

## Satırlar 419-420

- Enter/Escape işlemleri Miktar alanını da kapsıyor.
- Kaydet/Vazgeç satırına Miktar, Tür ve Fiyat alanları ekleniyor.

## Satır 423

- Normal görünümde Ürün adı, miktar ve tür tek satırda gösteriliyor.
- Örnek format: `Süt · 2 kilo`.

## Satırlar 425-429

- Ürün adı ve fiyatı kapsayan `<button>` oluşturuluyor.
- `aria-pressed` satın alma durumunu erişilebilirlik API'sine aktarıyor.
- `aria-label` alınan/alınmamış durumu okuyucu için açıklıyor.
- Satıra tıklandığında `togglePurchased` çağrılıyor.
- Alınmış satır için CSS `bought` sınıfı kullanılacak.

## Satır 432

- Satır düzenleme ve silme işlemlerinden sonra tek tıklanabilir ürün alanı ekleniyor.
- Ürün satırı artık soldaki kutucuğa değil ad/fiyat alanının tamamına tıklanabilir.

## Satır 439

- Share düğmesi boş liste veya düzenleme modunda devre dışı bırakılıyor.

## Satırlar 445-463

- `shareList` fonksiyonu ürünleri başlık, miktar, tür, fiyat ve toplamla metin haline getiriyor.
- Paylaşılacak satır formatı: `Ürün · Miktar Birim — Fiyat`.
- Tarayıcı `navigator.share` API'sini destekliyorsa native paylaşım menüsü açılıyor.
- Kullanıcı paylaşımı iptal ederse hata mesajı gösterilmiyor.
- Tarayıcı native paylaşımı desteklemiyorsa metin panoya kopyalanıyor.
- HTTPS veya desteklenmeyen tarayıcı gibi hatalar kullanıcıya açıklanan mesajla bildiriliyor.
- `togglePurchased` fonksiyonu mevcut ürünün durumunu tersine çeviriyor.
- Güncelleme Supabase'e gönderiliyor.
- Hata durumunda satır tekrar etkinleştiriliyor ve hata mesajı gösteriliyor.
- Başarılı durumda yerel liste veritabanından dönen kayıtla değiştiriliyor.
- Değişiklik sonrası ekran yeniden oluşturuluyor.

## Satır 466

- Ürün düzenleme fonksiyonunun imzasına `qi` (Miktar) ve `ui` (Tür) parametreleri ekleniyor.

## Satır 468

- Düzenlemede miktar ve tür değerleri okunuyor.

## Satır 470

- Miktar alanı sıfır, negatif veya geçersizse odak miktar alanına dönüyor.

## Satır 473

- Ürün güncellemesi artık `name`, `price`, `quantity`, `unit` alanlarını gönderiyor.
- Dönen kayıt `purchased`, `quantity`, `unit` alanlarıyla birlikte okunuyor.

## Satır 478

- Ürün ekleme formu adı, miktar, tür ve fiyat öğelerini birlikte alıyor.

## Satır 480

- Yeni ürünün miktar ve birim değerleri okunuyor.

## Satır 482

- Geçersiz miktarda odak Miktar alanına dönüyor.

## Satır 485

- Yeni ürün `name`, `price`, `quantity`, `unit`, `list_id` ile ekleniyor.
- Dönen kayıt bütün yeni alanlarla alınıyor.

## Satır 514

- Paylaşım düğmesinin `shareList` olayı bağlandı.
- Düğmeye basıldığında native share veya clipboard fallback devreye giriyor.

# Dosya 3: `mobile/src/lib/api.ts`

## Satır 10

- `Item` tipine `purchased: boolean` alanı eklendi.
- `Item` tipine `quantity: number` alanı eklendi.
- `Item` tipine `unit: 'adet' | 'kilo'` alanı eklendi.

## Satır 17

- `toItem` fonksiyonunun girdisine yeni alanların isteğe bağlı türleri eklendi.
- Supabase numeric/boolean yanıtlarını TypeScript'in beklediği tipe dönüştürmeye hazırlandı.

## Satırlar 21-23

- `purchased` değeri `Boolean(...)` ile dönüştürülüyor.
- Eksik miktar varsayılan olarak `1` oluyor.
- Eksik veya geçersiz birim dışında `kilo` seçiliyorsa `kilo`, tüm diğer durumlarda `adet` oluyor.

## Satır 94

- Mobil `fetchItems` sorgusu `purchased`, `quantity`, `unit` alanlarını da istiyor.

## Satır 105

- `createItem` imzasına varsayılan değerli `quantity` ve `unit` parametreleri ekleniyor.
- Eski çağrılar varsayılan `quantity=1`, `unit='adet'` ile uyumlu kalıyor.

## Satırlar 108-109

- Yeni ürün eklemede `quantity` ve `unit` veritabanına yazılıyor.
- Dönen ürün verisi satın alma durumu ve yeni alanlarla birlikte seçiliyor.

## Satır 115

- `updateItem` imzasına varsayılan değerli `quantity` ve `unit` parametreleri ekleniyor.

## Satır 118

- Mevcut ürün güncellemesinde adı, fiyatı, miktarı ve türü yazıyor.

## Satır 120

- Güncellenen ürünün tamamı yeni alanlarla Supabase'den geri alınıyor.

# Dosya 4: `mobile/src/screens/ItemsScreen.tsx`

## Satır 24

- `Editing` tipine `quantity: string` ekleniyor.
- `Editing` tipine `unit: 'adet' | 'kilo'` ekleniyor.

## Satırlar 32-33

- Yeni ürün formu için `newQuantity` state'i `1` varsayılanıyla ekleniyor.
- Yeni ürün formu için `newUnit` state'i `adet` varsayılanıyla ekleniyor.

## Satır 78

- Yeni ürün eklemede miktar, Türkçe virgülü noktayla dönüştürerek sayıya çevriliyor.

## Satır 80

- Miktar sonlu ve sıfırdan büyük değilse ekleme işlemi durduruluyor.

## Satır 84

- `createItem` çağrısına miktar ve tür geçiriliyor.

## Satırlar 89-90

- Başarılı ekleme sonrası yeni miktar `1` değerine sıfırlanıyor.
- Yeni tür `adet` değerine sıfırlanıyor.

## Satırlar 106-108

- Düzenleme sırasında miktar sayıya çevriliyor.
- Ürün adı boş, fiyat geçersiz veya miktar sıfır/negatif/geçersizse kayıt durduruluyor.
- Hata türüne göre uygun mesaj oluşturuluyor.

## Satır 113

- `updateItem` çağrısı düzenlenen miktar ve tür ile güncelleniyor.

## Satırlar 163-174

- Düzenleme satırına Miktar metin alanı ekleniyor.
- Ondalık klavye için `decimal-pad` seçiliyor.
- Düzenleme satırına Adet/Kilo değiştirici düğmesi ekleniyor.
- Düğme mevcut türü tersine çeviriyor.

## Satır 181

- Ekran okuyucu etiketine miktar ve tür ekleniyor.

## Satır 187

- Düzenleme durumuna mevcut miktar ve tür önceden dolduruluyor.

## Satır 194

- Ürün satırında gösterim `Ürün · Miktar Birim` biçimine dönüyor.

## Satırlar 217-228

- Yeni ürün formuna Miktar alanı ekleniyor.
- Miktar varsayılan olarak `1`.
- Ondalık klavye etkin.
- Yeni birim için tek düğmeli Adet/Kilo değiştirici ekleniyor.
- Değiştirici her basışta türü değiştiriyor.

## Satır 270

- Düzenleme Miktar alanına `72` piksel sabit genişlik tanımlanıyor.

# Dosya 5: `supabase/migrations/20261224_add_purchased_to_items.sql`

## Satır 1

- Migration dosyasına sahiplik sütununun eklenmesi için başlangıç komutu yazıldı.

## Satırlar 1-2

- `purchased` sütunu yoksa `false` varsayılanıyla ekleniyor.
- Eski kayıtlar otomatik olarak alınmamış sayılıyor.

## Satırlar 4-6

- `quantity` sütunu yoksa `numeric(12,3)` olarak ekleniyor.
- Varsayılan miktar `1`.
- `unit` sütunu yoksa `text` olarak ekleniyor.
- Varsayılan tür `adet`.

## Satırlar 8-25

- Quantity sütunu için pozitiflik doğrulama constraint'i oluşturuluyor.
- Constraint zaten varsa tekrar eklenmiyor.
- Unit sütunu için geçerli değerler `adet` ve `kilo` olarak doğrulanıyor.
- Constraint zaten varsa tekrar eklenmiyor.
- İşlem `DO $$` bloğu içinde güvenli ve idempotent yürütülüyor.

# Dosya 6: `supabase/schema.sql`

## Satır 26

- `purchased` sütunu yeni kurulumda oluşturuluyor.
- Türü `boolean`, varsayılan değeri `false`.

## Satır 27

- `quantity` sütunu yeni kurulumda oluşturuluyor.
- Türü `numeric(12,3)`, varsayılanı `1`.
- `quantity > 0` sınaması ekleniyor.

## Satır 28

- `unit` sütunu yeni kurulumda oluşturuluyor.
- Türü `text`, varsayılanı `adet`.
- Değerin `adet` veya `kilo` olması zorunlu.

# Dosya 7: `docs/IMPLEMENTATION_DOCUMENTATION.md`

## Bu dosyanın tamamı

- Uygulamaya ait tüm değişen dosyalar tek belgede listeleniyor.
- Her dosya ayrı başlık altında yazılıyor.
- Değişen satırlar ayrı satır aralıkları ve eski/yeni davranışlarıyla açıklanıyor.
- "vs.", "benzeri", "diğerleri" gibi kapsamı belirsiz atlatmalar kullanılmıyor.
- Bu belgenin kendisi de değişen dosyalar listesine dahil ediliyor.

# Dağıtım ve Çalıştırma Etkileri

## Supabase Migration

- Yeni uygulamayı mevcut veritabanına dağıtmadan önce migration dosyası bir kez çalıştırılmalıdır.
- Migration var olan sütunları silmez.
- Eski kayıtlar migration default değerlerini alır.
- `schema.sql` mevcut veritabanında tekrar çalıştırılmamalıdır çünkü dosyada `drop table if exists public.items cascade` bulunur.

## Web Dağıtımı

- `index.html` Cloudflare static assets olarak dağıtılır.
- Yeni HTML, CSS ve JavaScript Cloudflare yayınından sonra tarayıcıda geçerli olur.
- Satış durumu ve yeni sütunlar Supabase migration çalışmadan güncellenemez.

## Mobil İstemci

- Mobil ekranlar `quantity` ve `unit` alanlarını gönderiyor ve alıyor.
- Mobil istemci migration sonrası yeni alanlarla çalışabilir.
- Migration öncesi eski Supabase şemasıyla mobil sorguları yeni sütunları bulamayabilir.
