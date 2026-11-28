# CLAUDE.md — SonicControl

SonicControl, akıllı Bluetooth kulaklıkları yönetmek için geliştirilen bir Expo / React Native uygulamasıdır. Bu dosya, projede çalışırken uyulması **zorunlu** kuralları tanımlar.

---

## 1. Mimari ve Veri Dürüstlüğü

### 1.1 Tek doğruluk kaynağı: `types/device.ts`
- `types/device.ts` projenin **tek doğruluk kaynağıdır (Single Source of Truth)**. Cihaz ve pil verisinin şekli yalnızca burada tanımlanır (`HeadsetDevice`, `BatteryReading` vb.).
- Diğer dosyalarda bu tiplerin kopyası, gölge versiyonu veya "geçici" alternatif tipleri tanımlanmaz.
- İleride gerçek Bluetooth/BLE verileri geldiğinde **UI ekranları baştan yazılmaz**. Bunun yerine `services/` altında, ham native veriyi mevcut `HeadsetDevice` ve `BatteryReading` tiplerine dönüştüren **adaptörler** eklenir.
- Tiplerde değişiklik gerekiyorsa önce `types/device.ts` güncellenir, ardından `npx tsc --noEmit` ile etkilenen tüm yerler düzeltilir.

### 1.2 Bilinmeyen veri asla uydurulmaz
- Cihazın desteklemediği veya henüz okunamayan değerler `null` olarak temsil edilir.
- `null` bir değer için **asla sahte, tahmini, varsayılan veya "makul görünen" bir sayı üretilmez** (ör. `?? 100`, `?? 50`, rastgele değer, son bilinen değerin sessizce tekrar kullanılması).
- Arayüz, `null` değerler için her zaman **açıkça "Desteklenmiyor" / "Bilinmiyor"** gibi bir durum gösterir. Boş bir pil çubuğu veya `0%` göstermek de sahte veri sayılır.
- Mock veriler (Faz 1) gerçekçi olabilir, ancak mock olduğu kod içinde açıkça belirtilir ve `null` senaryoları da mock setinde bulunur.

### 1.3 Katman ayrımı
- UI bileşenleri (`app/` ve `components/`) içine **doğrudan native Bluetooth, BLE veya donanım çağrısı konmaz**.
- Veri akışı her zaman şu yönde ilerler:

  ```
  Native / Mock kaynak → services/ (adaptörler) → Zustand store → app/ & components/
  ```

- `app/` ve `components/` yalnızca store'dan okur ve store aksiyonlarını tetikler.
- Native modüller ve platforma özgü kod yalnızca `services/` katmanında yaşar.

---

## 2. Faz Disiplini

Proje 5 fazda ilerler:

| Faz | Kapsam |
|-----|--------|
| **Faz 1** | Expo Go + Mock UI |
| **Faz 2** | Dev Build + Android native Bluetooth cihaz tespiti |
| **Faz 3** | Pil ve BLE verileri |
| **Faz 4** | Bağlantı sağlığı ve analizi |
| **Faz 5** | Medya teşhisi ve desteklenen iOS alt özellikleri |

### Kurallar
- **Yalnızca aktif fazın görevi yapılır.**
- Gelecek fazlar için **boş native klasörler** (`android/`, `ios/`, config plugin'leri vb.), **kullanılmayan paketler** veya **erken soyutlamalar** eklenmez.
- Bir paket yalnızca aktif fazda gerçekten kullanılıyorsa `package.json`'a eklenir.
- Faz 1 Expo Go ile çalışmalıdır; Expo Go'da çalışmayan native bağımlılık eklenmez.
- **Her faz sonunda** TypeScript tip kontrolü çalıştırılır ve hatasız geçmelidir:

  ```bash
  npx tsc --noEmit
  ```

### Aktif faz
**Faz 1 — Expo Go + Mock UI**

---

## 3. Proje Yapısı ve Komutlar

```
types/device.ts        Tek doğruluk kaynağı (tipler)
services/              Mock profiller, simülasyon mantığı, okuma durumu (null ayrımı)
store/useDeviceStore.ts Zustand store — UI yalnızca buradan okur/yazar
app/                   Expo Router ekranları (Panel, Cihazlar, Bağlantı)
components/            Sunum bileşenleri (native çağrı içermez)
constants/             Tema ve etiketler
__tests__/             Saf store/servis testleri (Jest)
```

```bash
npx expo start          # Expo Go ile çalıştır
npm test                # Jest testleri
npx tsc --noEmit        # Tip kontrolü (her faz sonunda zorunlu)
```

- Expo paketleri `npx expo install` ile kurulur (sürümleri SDK ile hizalar).
- UI metinlerinde iki "değer yok" durumu ayrıdır: `services/readingStatus.ts` içindeki
  `UNSUPPORTED_TEXT` ("Bu kulaklık bu veriyi paylaşmıyor.") ve `NOT_READ_TEXT` ("Henüz veri alınmadı.").
