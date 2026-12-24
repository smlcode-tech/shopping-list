# shopping-list

Alışveriş oturumlarını, adlandırılmış listeleri ve ürünleri yöneten, Google ile giriş yapan çok kullanıcılı uygulama. Web sürümü statik `index.html` olarak Cloudflare Workers üzerinde; mobil sürüm Expo/React Native ile çalışır. Kullanıcı verileri, oturumlar ve satır seviyesi güvenlik Supabase'dedir.

## Özellikler

- Alışveriş oturumlarını tarih bazında oluşturma, düzenleme, listeleme ve silme
- Her oturum altında adlandırılmış listeler oluşturma, yeniden adlandırma ve silme
- Ürün adı, fiyat, miktar ve tür (`Adet`/`Kilo`) ile ekleme/düzenleme/silme
- Ürün satırına dokunarak kalıcı satın alma durumunu işaretleme ve kaldırma
- Sayfa başına 5, 10, 20 veya 50 ürün
- Tüm hiyerarşide toplam tutar gösterimi
- iOS Safari paylaşım menüsü veya tarayıcı panosuna liste aktarımı
- Google OAuth, kullanıcıya özel veri erişimi ve açık temada/karanlık temada otomatik renk uyumu

## Mimari

```text
index.html                 Cloudflare'de yayınlanan tek sayfalık web uygulaması
assets/                    Web ve mobil uygulamaları kullanan görseller
supabase/schema.sql        Yeni Supabase kurulumunun tabloları, RLS politikaları ve yetkileri
supabase/migrations/       Mevcut Supabase veritabanı için güvenli şema güncellemeleri
mobile/App.tsx             Mobil kök bileşeni, yazı tipleri, tema ve gezinme
mobile/src/auth/           Google OAuth, oturum sağlayıcısı ve deep-link giriş akışı
mobile/src/screens/        Alışverişler, Listeler ve Ürünler ekranları
mobile/src/components/     Tekrar kullanılabilir kart, satır, düğme ve form bileşenleri
mobile/src/lib/            Supabase API, biçimlendirme, oturum ve onay yardımcıları
wrangler.jsonc             Cloudflare Workers static-assets yapılandırması
```

## Web Modülü ve Fonksiyonlar

`index.html` tek dosyalı web uygulamasını sağlar. Dosya içindeki başlıca fonksiyonlar şunlardır:

| Fonksiyon | İşlev |
|---|---|
| `msg(t)` | Üst hata mesajını gösterir veya temizler |
| `updateUI()` | Oturum varsa uygulamayı, yoksa Google giriş ekranını gösterir |
| `setTotal(amount)` | Üst toplam rozeti metnini günceller ve değişim animasyonu tetikler |
| `switchView()` | Oturumlar, listeler ve ürünler arasındaki tek aktif görünümü değiştirir |
| `fmt(n)`, `fmtInput(n)`, `fmtDate(d)` | Para, düzenleme alanı ve tarih değerlerini biçimlendirir |
| `parsePrice(s)`, `parseQuantity(s)` | Fiyat ve pozitif miktar girdilerini sayıya dönüştürür |
| `fmtQuantity(n)`, `fmtUnit(unit)` | Miktar ve Adet/Kilo birimini okunabilir metne dönüştürür |
| `iconBtn(...)` | Satırların düzenle/sil/kaydet/vazgeç ikon düğmesini oluşturur |
| `emptyRow(text)` | Boş alışveriş, liste veya ürün durumunu görselle gösterir |
| `loadSessions()`, `renderSessions()`, `sessionRow(s)` | Alışveriş kayıtlarını getirir ve satırlarını çizdirir |
| `addSession()`, `saveSessionEdit(...)`, `removeSession(...)` | Alışveriş ekleme, tarih düzenleme ve cascade silme işlemlerini yapar |
| `openSession(id)` | Alışverişi seçer ve liste görünümüne geçer |
| `loadLists(...)`, `renderLists()`, `listRow(l)` | Seçili alışverişin listelerini getirir ve çizdirir |
| `addList()`, `saveListEdit(...)`, `removeList(...)` | Liste ekleme, yeniden adlandırma ve silme işlemlerini yapar |
| `openList(id,name)` | Listeyi seçer ve ürün görünümünü açar |
| `loadItems(...)`, `renderItems()` | Ürünleri satın alma, miktar ve birim alanlarıyla getirir/çizer |
| `add()`, `saveEdit(...)`, `remove(...)` | Ürün ekleme, düzenleme ve silme işlemlerini yapar |
| `togglePurchased(...)` | Ürünün satın alma durumunu Supabase'de tersine çevirir |
| `shareList()` | Listeyi native paylaşım menüsüne veya tarayıcı panosuna gönderir |
| `goBack()` | Ürün → Liste → Alışveriş sırasıyla bir üst görünümde açar |

## Mobil Modül ve Fonksiyonlar

### Kök ve oturum

| Dosya | Tanım |
|---|---|
| `mobile/App.tsx` | Yazı tiplerini ve açılış ekranını hazırlar, oturum durumuna göre giriş veya gezinme ağacı gösterir |
| `mobile/index.ts` | Expo kök bileşenini kayıt eder |
| `mobile/src/auth/AuthProvider.tsx` | Supabase oturum durumunu `AuthContext` üzerinden tüm ekrana dağıtır |
| `mobile/src/auth/googleSignIn.ts` | Sistem tarayıcısı ve PKCE kullanarak Google OAuth girişini başlatır ve dönüş kodunu oturuma çevirir |
| `mobile/src/lib/supabase.ts` | AsyncStorage kalıcılığı, token yenilemesi ve React Native AppState entegrasyonunu kurar |

### Veri katmanı

`mobile/src/lib/api.ts` dosyasındaki fonksiyonlar:

| Fonksiyon | İşlev |
|---|---|
| `fetchSessions()` | Alışverişleri ve alt toplamları getirir |
| `createSession(date)` | Yeni alışveriş tarihi ekler |
| `updateSessionDate(id,date)` | Alışveriş tarihini günceller |
| `deleteSession(id)` | Alışverişi cascade alt kayıtlarıyla siler |
| `fetchLists(sessionId)` | Bir alışverişe ait listeleri ve toplamlarını getirir |
| `createList(sessionId,name)` | Yeni liste ekler |
| `renameList(id,name)` | Liste adını günceller |
| `deleteList(id)` | Listeyi alt ürünleriyle siler |
| `fetchItems(listId)` | Ürünleri ad, fiyat, satın alma, miktar ve tür alanlarıyla getirir |
| `createItem(...)` | Yeni ürünü veritabanına ekler ve oluşturulan satırı döndürür |
| `updateItem(...)` | Ürün adını, fiyatını, miktarını ve türünü günceller |
| `deleteItem(id)` | Ürünü siler |
| `sumPrices(rows)` | PostgREST'ten gelen numeric/fiyat değerlerini sayıya çevirip toplar |
| `toItem(row)` | Supabase satırını mobil `Item` tipine dönüştürür |

### Ekranlar

| Dosya | İşlev |
|---|---|
| `mobile/src/screens/SessionsScreen.tsx` | Tarih ekleme, alışveriş satırları, düzenleme, silme ve yenileme |
| `mobile/src/screens/ListsScreen.tsx` | Seçili alışverişte liste ekleme, yeniden adlandırma, silme ve ürüne geçiş |
| `mobile/src/screens/ItemsScreen.tsx` | Ürün ekleme/düzenleme, fiyat, miktar, Adet/Kilo türü ve yerel liste |
| `mobile/src/screens/LoginScreen.tsx` | Google giriş kartı, hata durumu ve oturum başlatma düğmesi |

### Ortak bileşenler

| Dosya | İşlev |
|---|---|
| `Card.tsx` | Kenarlık, gölge ve isteğe bağlı gökkuşağı şeridini sağlar |
| `DateField.tsx` | iOS native tarih seçiciyi `YYYY-MM-DD` biçimine bağlar |
| `DateField.web.tsx` | Web derlemesinde tarayıcı tarih girişini sağlar |
| `EmptyState.tsx` | Boş liste durumunu kese görseli ve açıklama metniyle gösterir |
| `IconButton.tsx` | Satırların çizgi simge düğmelerini erişilebilirlik ve kilitlemeyle sunar |
| `ListCard.tsx` | Başlık, sayı rozeti ve kaydırılabilir gövdeyi tek kartta birleştirir |
| `PixelButton.tsx` | Birincil/normal pixel tarzı düğme ve basılı gölge davranışı |
| `Row.tsx` | Renkli kare işareti, ana alan, alt geçiş ve sağ aksiyonlarıyla satır |
| `RowActions.tsx` | Normal düzenle/sil ve düzenleme kaydet/vazgeç aksiyon çiftleri |
| `Screen.tsx` | Klavye, güvenli alan ve hata mesajı sarmalayıcısı |
| `TextField.tsx` | Etiketli veya etiketsiz metin kutusu ve odak referansı |
| `TotalBadge.tsx` | Üst başlıkta sabit sarı toplam rozeti |

### Temel yardımcılar

| Dosya | İşlev |
|---|---|
| `mobile/src/theme.ts` | Açık/koyu palet, yazı tipi isimleri, işaret renkleri ve `usePalette()` |
| `mobile/src/lib/format.ts` | Para, tarih, fiyat girişi ve ISO tarih dönüştürmeleri |
| `mobile/src/lib/confirm.ts` | iOS native silme onay penceresi |
| `mobile/src/lib/confirm.web.ts` | Web tarayıcı onay penceresi |
| `mobile/src/lib/config.ts` | Mobil ve web istemcisiyle paylaşılan Supabase URL ve publishable anahtarı |
| `mobile/src/navigation/types.ts` | React Navigation ekran adları ve rota parametre tipleri |

### Yapılandırma ve oluşturulan dosyalar

| Dosya | İşlev |
|---|---|
| `mobile/package.json` | Expo paketlerini, sürümlerini ve `start`/`ios`/`web`/`typecheck` komutlarını tanımlar |
| `mobile/package-lock.json` | Mobil bağımlılıkların kilitli sürüm ağacını üretir; npm tarafından oluşturulur |
| `mobile/app.json` | Expo uygulama adı, slug, şema, iOS bundle identifier ve splash/plugin ayarları |
| `mobile/tsconfig.json` | Expo TypeScript taban yapılandırmasını strict tip kontrolüyle genişletir |
| `mobile/AGENTS.md` | Expo SDK sürümlerini, test komutlarını ve mobil geliştirme kurallarını tanımlar |
| `wrangler.jsonc` | Cloudflare Worker adını, static assets kökünü ve PR önizleme ayarını tanımlar |
| `.assetsignore` | `mobile/`, `supabase/`, README ve git dosyalarını Cloudflare yayınından hariç tutar |
| `.gitignore` | Wrangler, node_modules ve yerel depolama dosyalarını git'e eklenmekten korur |
| `mobile/.gitignore` | Expo çıktıları, native klasörler, secret dosyaları ve yerel ortam dosyalarını korur |

## Supabase Veritabanı

`shopping_sessions` tablosu alışveriş tarihini ve kullanıcı kimliğini tutar. `lists` tablosu oturumla ilişkilidir. `items` tablosu listeyle ilişkilidir ve bu alanları tutar:

- `name`: Ürün adı
- `price`: Ürün fiyatı, `numeric(12,2)`
- `quantity`: Pozitif miktar, `numeric(12,3)`, varsayılan `1`
- `unit`: Yalnızca `adet` veya `kilo`, varsayılan `adet`
- `purchased`: Ürünün alınma durumu, varsayılan `false`

`supabase/schema.sql` yeni kurulum içindir. `supabase/migrations/20261224_add_purchased_to_items.sql` mevcut veritabanına sütunları ve doğrulama constraint'lerini idempotent şekilde ekler. Mevcut veritabanında `schema.sql` dosyasını tekrar çalıştırmak tabloyu siler; yalnızca migration dosyası çalıştırılmalıdır.

## Kurulum

1. Supabase'de yeni proje aç.
2. Yeni kurulumda `supabase/schema.sql` dosyasını SQL Editor'de çalıştır.
3. Mevcut veritabanında önce `supabase/migrations/20261224_add_purchased_to_items.sql` dosyasını çalıştır.
4. Google Cloud'da Web application OAuth istemcisi oluştur; Supabase callback adresini kullan:
   `https://<proje-ref>.supabase.co/auth/v1/callback`
5. Supabase Authentication → Providers → Google bölümüne Client ID ve Secret gir.
6. Supabase Authentication → URL Configuration bölümünde uygulama alan adını ve deep-link dönüş adreslerini ekle.
7. Cloudflare Workers Builds'te depoyu bağla, Worker adını `shopping-list` yap.
8. Build command alanını boş bırak; deploy command olarak `npx wrangler deploy` kullan.
9. Cloudflare'den çıkan Workers adresini Supabase Redirect URLs listesine ekle.

Mobil uygulama için temel komutlar:

```bash
cd mobile
npm install
npx expo start
npm run typecheck
```

## Yerel Geliştirme

```bash
npx wrangler dev
```

Web sürümü varsayılan olarak `http://localhost:8787` adresinde çalışır.

## Barındırma ve Veri

- Web sitesi Cloudflare Workers static assets üzerinde çalışır.
- Mobil uygulama Expo/React Native ile derlenir.
- Veritabanı ve kullanıcı kimlik doğrulaması Supabase'dedir.
- Hosting sağlayıcısı değiştiğinde Supabase verisi otomatik olarak silinmez.
- Supabase publishable anahtarı herkese açık olabilir; veri erişimini koruyan Row Level Security policy'leridir.
- Ürünlere miktar ve tür (Adet/Kilo) ekleme
- Ürüne dokunarak alındı durumunu işaretleme; durum Supabase'e kaydedilir ve siteyi başka cihazda açınca korunur
- Sayfa başına 5, 10, 20 veya 50 ürün; seçim tarayıcıda hatırlanır
- Toplam tutar tüm ürünlerin toplamıdır ve üst çubukta sağda görünür
- Ürün listesini paylaşım menüsünden Notlar'a gönderme (desteklenmeyen tarayıcılarda panoya kopyalama)
- Google ile giriş, kullanıcıya özel liste (Row Level Security)
- Renkli, pixel art esintili arayüz; açık ve koyu tema (işletim sistemi ayarını izler)

## Yapı

```
index.html            Tüm arayüz ve mantık (derleme adımı yok)
assets/               Pixel art favicon (kese + kalp): SVG, ICO, PNG, Apple touch icon
supabase/schema.sql   İlk kurulum için tablo, güvenlik politikaları ve yetkiler
supabase/migrations/  Mevcut veritabanları için güvenli şema güncellemeleri
wrangler.jsonc        Cloudflare Workers dağıtım ayarı (yalnızca statik dosyalar)
.assetsignore         Cloudflare'e yüklenmeyecek dosyalar (README, supabase/, mobile/, .git ...)
mobile/               iOS uygulaması (Expo + React Native); aynı Supabase projesini kullanır
```

## Kurulum

1. Supabase'de yeni proje aç, `supabase/schema.sql` dosyasını SQL Editor'de çalıştır.
2. Google Cloud'da OAuth istemcisi (Web application) oluştur. Yönlendirme adresi: `https://<proje-ref>.supabase.co/auth/v1/callback`
3. Supabase → Authentication → Providers → Google: Client ID ve Secret'ı gir, sağlayıcıyı aç.
4. Supabase → Authentication → URL Configuration: sitenin adresini Site URL ve Redirect URLs listesine ekle.
5. `index.html` içindeki `createClient(...)` satırına kendi proje adresini ve publishable anahtarını yaz.
6. Cloudflare → Workers & Pages → Create → Import a repository: bu depoyu seç. Proje adı `wrangler.jsonc` içindeki `name` ile aynı olmalı (`shopping-list`). Derleme komutu boş, deploy komutu `npx wrangler deploy`.
7. Çıkan `https://shopping-list.<hesap>.workers.dev` adresini 4. adımdaki Redirect URLs listesine ekle. Eklenmezse Google girişi seni Site URL'e geri gönderir.

Önceden kurulmuş Supabase projesini kullanıyorsan, yeni özelliği dağıtmadan önce `supabase/migrations/20261224_add_purchased_to_items.sql` dosyasını SQL Editor'de bir kez çalıştır. Eski ürünler alınmamış olarak kalır. Mevcut veritabanında `schema.sql` dosyasını tekrar çalıştırma; bu dosya `items` tablosunu silip yeniden oluşturur.

Yerelde denemek için: `npx wrangler dev` (http://localhost:8787).

## iOS uygulaması (mobile/)

Sitenin aynısı, telefonda yerel uygulama olarak: Alışverişlerim > Listelerim > Ürünler, Google ile giriş, açık/koyu tema. Aynı Supabase projesine bağlanır; sitede eklenen ürün uygulamada da görünür. Sitedeki sayfalama yerine ürünler tek kaydırmalı listede gösterilir.

```
mobile/App.tsx                Kök bileşen: yazı tipleri, oturuma göre giriş/uygulama, gezinme yığını
mobile/src/lib/               Supabase istemcisi, sorgular (api.ts), biçimlendirme, onay penceresi
mobile/src/auth/              Google girişi (tarayıcı + deep link + PKCE) ve oturum bağlamı
mobile/src/screens/           Giriş, Alışverişlerim, Listelerim, Ürünler ekranları
mobile/src/components/        Kart, düğme, satır, toplam rozeti, tarih seçici ...
mobile/assets/                Uygulama ikonu ve açılış görseli (sitedeki faviconlardan üretildi)
```

### Bir kerelik Supabase ayarı

Supabase → Authentication → URL Configuration → Redirect URLs listesine şunları ekle:

- `alisveris://auth-callback`: kendi derlediğin uygulama (EAS veya Xcode)
- `exp://**`: Expo Go ile deneme (adres bilgisayarının yerel IP'sini içerdiği için joker karakterle)

Eklenmezse Google girişi uygulamaya dönmez, Site URL'e gider.

### Telefonda deneme (Expo Go, ücretsiz)

1. iPhone'a App Store'dan **Expo Go**'yu kur.
2. Bilgisayarda: `cd mobile && npm install && npx expo start`
3. Terminaldeki QR kodu iPhone kamerasıyla okut. Telefon ve bilgisayar aynı Wi-Fi'da olmalı.

Expo Go, bilgisayardaki sunucu açıkken çalışır; kalıcı bir uygulama değildir.

### Telefona kalıcı kurulum

- **Apple Developer hesabı varsa (yıllık 99 $):** `npx eas-cli@latest build --platform ios`. Mac gerekmez, derleme Expo'nun bulutunda yapılır. Cihazını önce `npx eas-cli@latest device:create` ile kaydet ve derleme profilinde "internal distribution" seç.
- **Mac varsa, ücretsiz Apple ID ile:** `cd mobile && npx expo run:ios --device`. Uygulama 7 günde bir yeniden yüklenmeli (Apple'ın ücretsiz hesap sınırı).

Tip kontrolü: `cd mobile && npm run typecheck`

## Barındırma ve veri

Site Cloudflare Workers'ta statik dosya olarak sunulur (önceden Vercel'deydi). Tüm veri ve kullanıcılar Supabase'dedir; barındırma sağlayıcısını değiştirmek veriye dokunmaz.

## Güvenlik notu

`index.html` içindeki anahtar herkese açık (publishable) anahtardır, gizli değildir. Verileri koruyan şey `supabase/schema.sql` içindeki Row Level Security politikalarıdır.
