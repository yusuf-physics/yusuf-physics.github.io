---
title: "Qur'an App (Kur'ân-ı Kerîm)"
date: 2026-11-30
summary: "The Qur'an in the Turkish Diyanet mushaf script, five Turkish translations, Risale-i Nur commentary notes and tafsir in one app. Downloadable for Android, also runs in the browser, works offline."
tags: ["Qur'an", "App", "Android"]
category: "App"
---

An app I built for my own reading, bringing the Qur'an, its Turkish translations and commentary together. The Arabic text follows the Turkish orthography of the mushaf printed by Türkiye's Presidency of Religious Affairs (Diyanet), set in the classical Shaikh Hamdullah script; page, juz and hizb numbers match the Diyanet mushaf. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/kuran/Kurani-Kerim.apk" download>
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>
  <span class="pdf-text"><strong>Download the Android app (APK)</strong><small>Version 1.6 · 9 MB · Android 7.0 or later · works offline</small></span>
</a>
<a class="pdf-card" href="/kuran/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 6.5C10 4.8 7 4.3 3.5 4.5v13.8c3.5-.2 6.5.3 8.5 2 2-1.7 5-2.2 8.5-2V4.5c-3.5-.2-6.5.3-8.5 2z"/><path d="M12 6.5v13.8"/></svg></span>
  <span class="pdf-text"><strong>Open in the browser</strong><small>On any device, iPhone included, nothing to install</small></span>
</a>
</div>

<div class="app-shots">
  <figure><img src="/kuran/ekran/1-kutuphane.jpg" alt="Library screen with a resume card and section tiles" loading="lazy"><figcaption>Library</figcaption></figure>
  <figure><img src="/kuran/ekran/2-mushaf.jpg" alt="Surah al-Mujadila, page 541, in the Shaikh Hamdullah script" loading="lazy"><figcaption>Mushaf · page 541</figcaption></figure>
  <figure><img src="/kuran/ekran/3-meal-hasiye.jpg" alt="Translation of al-Baqara 142 with its occasion of revelation opened below" loading="lazy"><figcaption>Translation and note</figcaption></figure>
</div>

### Features

- **Four reading sections:** Qur'an, Translation, Qur'an with Translation, and Tafsir. Each remembers its own place; the app opens on the Library screen and returns to your last verse with one tap.
- **Page-by-page reading:** every screen is one mushaf page. Swipe right at the end of a page for the next one; pages read are counted per day and in total. A scrolling surah view is also available.
- **Translations:** Diyanet İşleri, Diyanet Vakfı, Muhammad Asad (Turkish) and Elmalılı Hamdi Yazır (original and simplified), plus Latin transliteration.
- **Commentary notes (haşiye):** the **occasion of revelation** (asbāb al-nuzūl) with the related hadith under 200 verses, from authenticated narrations. A reason shared by several verses is shown once, at the first verse of the group. Short Risale-i Nur excerpts can be turned on in settings, with "read in full" opening the whole section.
- **Long press on a verse:** share to WhatsApp, copy, create a verse image, bookmark, note, save, highlight, compare translations.
- **Search:** words in the translation, "2:255" for a verse, "110. sayfa" for a page.
- **Appearance:** centred, right- or left-aligned mushaf lines; nine themes, font and size settings, a warm night filter, auto-scroll and keep-screen-on.

### Installing on Android

1. Download the APK with the button above and tap the file.
2. If asked, allow installing unknown apps for the app you opened the file with.
3. If Play Protect warns about an unrecognised app, choose "Install anyway". This is expected for apps from outside the Play Store.

New versions install over the old one from the same link without losing bookmarks or notes. The app requests no permissions and collects no data; everything stays on the phone.

### Sources

- Arabic text: Turkish orthography of the Diyanet mushaf, compiled in [alperenugus/Kuran](https://github.com/alperenugus/Kuran) (CC BY 4.0). Medina script option: [Tanzil Project](https://tanzil.net) (CC BY 3.0).
- Script: the "Shaikh Hamdullah Mushaf" font distributed by Diyanet (© Muhammet Abay).
- Translations and transliteration: from tanzil.net and qurandatabase.org via [quran-api](https://github.com/fawazahmed0/quran-api); copyright remains with their owners.
- Occasions of revelation: Ibrahim Muhammad al-Ali, *Sahih Asbab al-Nuzul*, via [asbab-al-nuzul-dataset](https://github.com/mostafaahmed97/asbab-al-nuzul-dataset) (MIT); the Turkish summaries were written for this app.
- Risale-i Nur: Diyanet's authenticated text, [alitekdemir/Risale-i-Nur-Diyanet](https://github.com/alitekdemir/Risale-i-Nur-Diyanet) (CC BY-ND 4.0). Verses were matched to passages automatically by searching the Arabic text.
