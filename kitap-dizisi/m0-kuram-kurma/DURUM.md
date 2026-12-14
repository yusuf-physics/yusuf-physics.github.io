# M0 yazım durumu

Kitap: **Matematiksel Kuram Nasıl Kurulur?** (her matematik kitabının Kısım 0'ı; tek başına baskı). Plan: `PLAN.md`.
Hedef: ≥22 sayfa (F0 gibi giriş kısmı; 200 sayfa koşulu bu giriş kitabı için geçerli değildir, OTOMATIK-GOREV.md).

| Dosya | Durum |
|---|---|
| ortak/kuram-kurma.tex (A yarısı: §1–5) | bitti |
| ortak/kuram-kurma-2.tex (B yarısı: §6–12, özet, 15 alıştırma) | bitti |
| ortak/kuram-kurma-yanitlar.tex | bitti (13 yanıt) |
| ortak/kuram-kurma-kaynaklar.tex | bitti |
| m0-kuram-kurma/kuram-kurma-tek.tex (kapak, künye) | hazır |

Başlangıç: 13 Aralık 2026 (zamanlanmış görev). Yazım: 15 Aralık 2026 (tek oturum).
Derleme: 46 sayfa (Kısım 0 bölümü 37 s.; kanıtlar eksiksiz olduğu için ≈20 sayfalık hedefin üstünde). xelatex: hata, tanımsız gönderim ve taşma yok.
M1'in önsözü ve makrolarıyla da derlendi (sorun yok). Kısım 0 dosyalarında `\N`, `\Z` kullanılmaz, `\mathbb{N}` yazılır: Belge gövdesinde `\N` hazır tanımlı (`\ERROR`) olduğundan `\providecommand` işe yaramaz; makrolar yalnızca kitabın önsözünde (`\newcommand`) tanımlanabilir.

**Tamamlandı ve yayımlandı: 15 Aralık 2026, 46 sayfa** (`static/Matematiksel_Kuram_Nasil_Kurulur.pdf`, https://yusuf-physics.github.io/posts/matematiksel-kuram-nasil-kurulur/). Matematik hattında sıradaki kitap: M1.
