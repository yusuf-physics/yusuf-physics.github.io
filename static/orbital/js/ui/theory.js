/* Teori ve kılavuz içeriği */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};
  AOS.THEORY_HTML = [
    '<h2>Nasıl kullanılır?</h2>',
    '<ul>',
    '<li><b>Atom Simülatörü:</b> Proton (+/−) eklemek elementi değiştirir, nötron eklemek izotopu, elektron eklemek/çıkarmak ise iyonu. Sağ paneldeki tüm özellikler (dizilim, çekirdek kararlılığı, iyonlaşma enerjisi, iletkenlik, spektrum…) anında yeniden hesaplanır. Olay günlüğü her adımda ne olduğunu açıklar.</li>',
    '<li><b>Orbitaller:</b> Orbital diyagramındaki bir kutuya ya da görüntüleyicinin altındaki orbital düğmelerine tıklayın. "Tüm dolu orbitaller" seçeneği atomun tüm elektron bulutunu gösterir. "ψ Kesiti" düğüm düzlemlerini ve faz işaretlerini görmenin en iyi yoludur.</li>',
    '<li><b>Çekirdek:</b> "Boz" düğmesi çekirdeği bir adım bozar (α, β⁻, β⁺/EC…), "Zincir" kararlı bir çekirdeğe ulaşana kadar bozunma zincirini izler (ör. ²³⁸U → ²⁰⁶Pb).</li>',
    '<li><b>Moleküller:</b> Kütüphaneden bir molekül seçin. Elektron +/− moleküler iyon/radikal oluşturur (iki atomlu moleküllerde MO diyagramı ve bağ derecesi, tek merkezli moleküllerde VSEPR geometrisi yeniden hesaplanır). H⁺ +/− asit–baz tepkimesidir (H₂O → H₃O⁺ / OH⁻). Bir atomu seçip proton/nötron değiştirerek çekirdek dönüşümü (CH₄ → NH₄⁺) veya izotop değişimi (H₂O → D₂O) yapabilirsiniz.</li>',
    '<li><b>Ölçüm:</b> Molekülde 2 atom seçerek uzaklık, 3 atomla açı, 4 atomla dihedral açı ölçülür.</li>',
    '</ul>',

    '<h2>1. Atomun yapısı</h2>',
    '<p>Bir atom, proton (p⁺) ve nötronlardan (n⁰) oluşan küçük ve yoğun bir çekirdek ile onu çevreleyen elektronlardan (e⁻) oluşur. <b>Proton sayısı Z</b> elementin kimliğidir; <b>nötron sayısı N</b> izotopu belirler (kütle numarası A = Z + N); <b>elektron sayısı</b> ise yükü belirler (q = Z − e).</p>',
    '<ul><li>Z değişirse → farklı element (çekirdek dönüşümü / transmutasyon).</li><li>N değişirse → aynı elementin farklı izotopu (kimya neredeyse aynı, kütle ve kararlılık farklı).</li><li>e değişirse → iyon: katyon (e &lt; Z) ya da anyon (e &gt; Z).</li></ul>',

    '<h2>2. Orbitaller ve dalga fonksiyonları</h2>',
    '<p>Elektronlar belirli yörüngelerde dönmez; Schrödinger denkleminin çözümleri olan <b>dalga fonksiyonlarıyla (ψ)</b> tanımlanır. |ψ|² elektronu bir noktada bulma olasılık yoğunluğudur. Görüntüleyicideki her nokta bu dağılımdan Monte Carlo yöntemiyle çekilmiş bir örnektir.</p>',
    '<span class="formula">ψ<sub>nℓm</sub>(r,θ,φ) = R<sub>nℓ</sub>(r) · Y<sub>ℓm</sub>(θ,φ)\nR<sub>nℓ</sub>(r) = N · ρ<sup>ℓ</sup> · e<sup>−ρ/2</sup> · L<sub>n−ℓ−1</sub><sup>2ℓ+1</sup>(ρ),   ρ = 2Z<sub>eff</sub>r / (n a₀)</span>',
    '<p>Kuantum sayıları: <b>n</b> (baş, 1,2,3…: enerji ve boyut), <b>ℓ</b> (açısal momentum, 0…n−1: şekil s,p,d,f), <b>mℓ</b> (manyetik, −ℓ…+ℓ: yönelim), <b>mₛ</b> (spin, ±½). Radyal düğüm sayısı n−ℓ−1, açısal düğüm sayısı ℓ\'dir. Gösterilen orbitaller reel (gerçel) küresel harmoniklerdir (pₓ, p_y, p_z, d_xy…). Turuncu/mavi renk ψ\'nin işaretidir (faz); bu işaret, orbitaller örtüşüp bağ oluşturduğunda belirleyicidir.</p>',
    '<p><b>Yaklaşım:</b> Çok elektronlu atomlarda her alt kabuk, Slater kurallarından bulunan etkin yük Z<sub>eff</sub> ile hidrojen benzeri orbital olarak çizilir. Bu nitel olarak doğru boyut ve şekilleri verir; kesin dalga fonksiyonları için Hartree–Fock gibi yöntemler gerekir.</p>',

    '<h2>3. Elektron dizilimi kuralları</h2>',
    '<ul><li><b>Aufbau (Madelung) kuralı:</b> Orbitaller (n+ℓ) değeri artan sırada, eşitse n küçük olan önce dolar: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p.</li>',
    '<li><b>Pauli ilkesi:</b> Bir orbitalde en fazla 2 elektron (zıt spinli) bulunur.</li>',
    '<li><b>Hund kuralı:</b> Eş enerjili orbitallere elektronlar önce tek tek, paralel spinle yerleşir.</li>',
    '<li><b>İstisnalar:</b> Cr, Cu, Mo, Ag, Au, Pd, La, Ce, Gd, Pt, Ac, Th, Pa, U, Np, Cm, Lr gibi elementlerde yarı/tam dolu alt kabuk kararlılığı veya relativistik etkiler nedeniyle sapmalar vardır (NIST verileri kullanılır).</li>',
    '<li><b>Katyonlar:</b> Elektronlar en yüksek enerjili iyon orbitalinden koparılır: önce np, sonra ns, sonra (n−1)d, sonra (n−2)f. Örn. Fe: [Ar]3d⁶4s² → Fe²⁺: [Ar]3d⁶ (4s önce boşalır).</li></ul>',
    '<p><b>Terim sembolü</b> <span class="mono">²ˢ⁺¹L<sub>J</sub></span> Hund kurallarıyla bulunur: en büyük S, sonra en büyük L; alt kabuk yarıdan az doluysa J = |L−S|, fazlaysa J = L+S.</p>',
    '<span class="formula">Slater kuralları: Z<sub>eff</sub> = Z − σ\n  aynı (ns,np) grubundaki her elektron: 0,35 (1s için 0,30)\n  (n−1) kabuğundaki her elektron: 0,85 ;  (n−2) ve daha içteki: 1,00\n  d/f elektronu için: aynı grup 0,35, soldaki tüm gruplar 1,00\n  Orbital enerjisi ≈ −13,6 eV · Z<sub>eff</sub>² / n*²   (n* = 1, 2, 3, 3,7, 4,0, 4,2)</span>',

    '<h2>4. İyonlaşma enerjisi ve elektron ilgisi</h2>',
    '<p>İyonlaşma enerjisi (IE) gaz halindeki bir atomdan/iyondan bir elektronu koparmak için gereken enerjidir. Ardışık IE\'ler her zaman artar; <b>soy gaz çekirdeğine</b> ulaşıldığında büyük bir sıçrama olur (Na: IE₁ = 496, IE₂ = 4562 kJ/mol). Simülasyon, veri varsa deneysel ardışık IE\'leri; tek elektronlu iyonlar için tam formülü (IE = 13,606·Z² eV); diğer durumlarda Slater toplam enerji farkını kullanır.</p>',
    '<p>Elektron ilgisi (EA), bir elektron eklendiğinde açığa çıkan enerjidir. Halojenlerde en büyüktür. İkinci elektron ilgisi daima negatiftir (enerji gerekir): O²⁻ ve N³⁻ gibi iyonlar gaz fazında bağlı değildir, ancak kristal örgü enerjisi sayesinde katılarda kararlıdır.</p>',

    '<h2>5. Çekirdek fiziği</h2>',
    '<span class="formula">Weizsäcker (yarı-deneysel kütle) formülü:\nB(Z,A) = a<sub>V</sub>A − a<sub>S</sub>A<sup>2/3</sup> − a<sub>C</sub>Z(Z−1)/A<sup>1/3</sup> − a<sub>A</sub>(N−Z)²/A ± δ\na<sub>V</sub> = 15,75  a<sub>S</sub> = 17,8  a<sub>C</sub> = 0,711  a<sub>A</sub> = 23,7  δ = 11,18/√A  (MeV)\nAtom kütlesi: M = Z·m(¹H) + N·m<sub>n</sub> − B/c²</span>',
    '<p>Terimler sırasıyla hacim (güçlü kuvvetin doyumu), yüzey, Coulomb itmesi, asimetri (Pauli ilkesi) ve eşleşme etkilerini temsil eder. Bilinen çekirdekler için AME2020 ölçülmüş bağ enerjileri kullanılır.</p>',
    '<ul><li><b>Kararlılık:</b> Doğada kararlı çekirdekler NUBASE/IUPAC verisinden alınır. Veride olmayan çekirdekler için Q değerleri hesaplanır:</li></ul>',
    '<span class="formula">Q(β⁻) = [M(Z,N) − M(Z+1,N−1)]c²    Q(EC) = [M(Z,N) − M(Z−1,N+1)]c²    Q(β⁺) = Q(EC) − 1,022 MeV\nQ(α) = B(Z−2,N−2) + B(⁴He) − B(Z,N)     Sₙ = B(Z,N) − B(Z,N−1)     Sₚ = B(Z,N) − B(Z−1,N)\nSₙ &lt; 0 → nötron damlama çizgisinin ötesi;  Sₚ &lt; 0 → proton damlama çizgisinin ötesi\nAlfa yarı ömrü (Viola–Seaborg): log₁₀T½ = (aZ + b)/√Qα + cZ + d</span>',
    '<p>Nötron fazlası olan çekirdekler β⁻, proton fazlası olanlar β⁺/EC ile bozunur; ağır çekirdekler (Z &gt; 82) genellikle α yayar, çok ağırlar kendiliğinden bölünür (SF). <b>Sihirli sayılar</b> (2, 8, 20, 28, 50, 82, 126) dolu çekirdek kabuklarına karşılık gelir ve ek kararlılık sağlar (ör. ⁴He, ¹⁶O, ⁴⁰Ca, ²⁰⁸Pb çift sihirlidir). Nükleon başına bağ enerjisi ⁵⁶Fe–⁶²Ni civarında en yüksektir: hafif çekirdekler füzyonla, ağır çekirdekler fisyonla enerji açığa çıkarır.</p>',

    '<h2>6. Spektrum</h2>',
    '<span class="formula">1/λ = R<sub>M</sub> · Z² · (1/n₁² − 1/n₂²),   R<sub>M</sub> = R<sub>∞</sub> / (1 + mₑ/M<sub>çekirdek</sub>)</span>',
    '<p>Tek elektronlu türler için spektrum çizgileri tam olarak hesaplanır; çekirdek kütlesine bağlı R<sub>M</sub> nedeniyle izotoplar arasında küçük kaymalar oluşur. Çok elektronlu nötr atomlar için NIST\'ten derlenen güçlü görünür çizgiler gösterilir.</p>',

    '<h2>7. Elektriksel iletkenlik ve bant kuramı</h2>',
    '<p>Katılarda atomik orbitaller birleşerek enerji bantları oluşturur. <b>Metallerde</b> değerlik ve iletim bantları örtüşür (serbest elektron denizi) → yüksek iletkenlik. <b>Yarı iletkenlerde</b> küçük bir bant aralığı (Si: 1,12 eV) vardır; sıcaklık ve katkılama iletkenliği artırır. <b>Yalıtkanlarda</b> bant aralığı büyüktür (elmas: 5,5 eV). İyonik katılar katı halde yalıtkandır ama eriyik/çözelti halinde iyonlar yük taşır.</p>',

    '<h2>8. Kimyasal bağlar</h2>',
    '<h3>Bağ türü ve elektronegatiflik</h3>',
    '<span class="formula">Δχ &lt; 0,4 → apolar kovalent     0,4 ≤ Δχ &lt; 1,7 → polar kovalent     Δχ ≥ 1,7 (metal–ametal) → iyonik\nİyonik karakter (Pauling) = 1 − exp(−Δχ²/4)\nPauling bağ enerjisi: D(A–B) = ½[D(A–A) + D(B–B)] + 96,5·Δχ²  (kJ/mol)</span>',
    '<h3>VSEPR (değerlik kabuğu elektron çifti itmesi)</h3>',
    '<p>Merkez atom çevresindeki elektron bölgeleri (bağlar + ortaklanmamış çiftler) birbirinden olabildiğince uzaklaşır. AXₙEₘ gösteriminde X bağlı atom, E ortaklanmamış çifttir. İtme sırası: OÇ–OÇ &gt; OÇ–BÇ &gt; BÇ–BÇ. Bu nedenle CH₄ (109,5°) → NH₃ (106,7°) → H₂O (104,5°) açıları küçülür. Simülasyon merkez atom etrafındaki elektronları toplam değerlik elektronundan hesaplar:</p>',
    '<span class="formula">T = V<sub>merkez</sub> + ΣV<sub>ligand</sub> − q\nMerkezdeki bağ yapmayan elektron = T − 8·(H olmayan ligand) − 2·(H ligand)\nSterik sayı = ligand sayısı + ortaklanmamış çift (+ tek elektron)  →  sp, sp², sp³, sp³d, sp³d²</span>',
    '<p>Bilinen türler için deneysel bağ açıları ve uzunlukları kullanılır; bilinmeyenler için VSEPR kurallarıyla tahmin yapılır (ağır merkez atomlu hidrürlerde ~92°, Drago kuralı). Elektron ekleyip çıkarınca geometri değişir: NO₂⁺ (doğrusal, 180°) → NO₂ (134°, radikal) → NO₂⁻ (115°).</p>',
    '<h3>Molekül orbital (MO) teorisi</h3>',
    '<span class="formula">Bağ derecesi = (bağlayıcı e⁻ − karşı bağlayıcı e⁻) / 2\nB₂, C₂, N₂ (s–p karışımı):  σ2s &lt; σ*2s &lt; π2p &lt; σ2p &lt; π*2p &lt; σ*2p\nO₂, F₂, Ne₂:                 σ2s &lt; σ*2s &lt; σ2p &lt; π2p &lt; π*2p &lt; σ*2p\nBağ derecesi–uzunluk (Pauling): r(n) = r(1) − 71 pm · log₁₀(n)</span>',
    '<p>MO teorisi, Lewis yapılarının açıklayamadığı O₂\'nin paramanyetizmasını (π* orbitallerinde iki eşleşmemiş elektron) ve He₂\'nin bağ yapmamasını açıklar. H–X molekülleri (HF, HCl…) için X\'in ns ve πp orbitalleri bağ yapmayan olarak ele alınır.</p>',
    '<h3>İzotop etkisi ve titreşimler</h3>',
    '<span class="formula">ν = (1/2πc)·√(k/μ),   μ = m₁m₂/(m₁+m₂)\nZPE = ½ Σ hν,   D₀ = Dₑ − ZPE   →   ağır izotopta D₀ büyür</span>',
    '<h3>İyonik bağ ve örgü enerjisi</h3>',
    '<span class="formula">Born–Haber: ΔH°f = ΔH<sub>süb</sub>(M) + ΣIE(M) + ΔH<sub>atom</sub>(X) + ΣEA(X) − U\nKapustinskii: U = 1,2025×10⁻⁴ · ν·|z⁺z⁻| / r₀ · (1 − 3,45×10⁻¹¹/r₀)   J/mol  (r₀ metre)\nBorn–Landé: U = N<sub>A</sub>·M·|z⁺z⁻|·e² / (4πε₀r₀) · (1 − 1/n)</span>',
    '<h3>Bağ enerjilerinden tepkime entalpisi</h3>',
    '<span class="formula">ΔH ≈ Σ D(kırılan bağlar) − Σ D(oluşan bağlar)</span>',

    '<h2>9. Sınırlamalar</h2>',
    '<ul><li>Orbitaller hidrojen benzeri + Slater Z<sub>eff</sub> yaklaşımıyla çizilir; elektron korelasyonu, relativistik etkiler ve spin–yörünge etkileşimi ihmal edilir.</li>',
    '<li>Slater tahminli iyonlaşma enerjileri ±%10–20 hata içerebilir; deneysel değer varsa o kullanılır ve kaynak belirtilir.</li>',
    '<li>Weizsäcker formülü hafif çekirdeklerde ve sihirli sayılar civarında daha az doğrudur; tahmin edilen bozunma türleri "model tahmini" olarak işaretlenir.</li>',
    '<li>Çok merkezli moleküllerde iyonlaşma veya protonlama sonrası geometri yeniden optimize edilmez.</li>',
    '<li>Dipol momenti modeli basit bağ dipolü toplamıdır; mümkün olduğunda deneysel değer gösterilir.</li>',
    '<li>Element özellikleri (erime noktası, iletkenlik vb.) nötr elementin bulk halini tanımlar.</li></ul>',

    '<h2>10. Veri kaynakları</h2>',
    '<p>IUPAC 2021 atom kütleleri ve izotop bollukları · NIST Atomik Spektrum Veritabanı ve temel hal dizilimleri · CRC Handbook of Chemistry and Physics · NUBASE2020 / AME2020 (yarı ömür ve kütleler) · Shannon (1976) iyon yarıçapları · Cordero (2008) ve Pyykkö kovalent yarıçapları · NIST CCCBDB ve Huber–Herzberg (iki atomlu sabitler) · Standart ders kitabı ortalama bağ entalpileri. Değerler eğitim amaçlı derlenmiştir; kritik uygulamalarda birincil kaynaklara başvurun.</p>'
  ].join('\n');
})(typeof window !== 'undefined' ? window : globalThis);
