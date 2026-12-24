#!/bin/bash
# Tek bölümü sınama derlemesi (iki geçiş).
# Kullanım (herhangi bir dizinden):  bash araclar/derle.sh KITAP_DIZINI N
#   ör.  bash araclar/derle.sh matematik-3-analiz-2 4
# Çıktı: /tmp/claude-0/test/KITAP_DIZINI/bNN/test-bolum.pdf (ve .aux, .log)
# Not: xelatex bu ortamda kum havuzunda çalışır, yalnızca çalışma dizinini görür ve var olan PDF/log'un
# üstüne yazmaz; bu yüzden derleme kitap-dizisi dizininden \input@path ile yapılır ve eski çıktılar her
# geçişten önce silinir.
set -u
KOK=$(cd "$(dirname "$0")/.." && pwd)
KITAP=${1%/}; N=$2
NN=$(printf '%02d' "$N")
F=$(ls "$KOK/$KITAP/bolumler/b${NN}-"*.tex 2>/dev/null | head -1)
[ -z "$F" ] && { echo "bolumler/b${NN}-*.tex yok"; exit 1; }
DOSYA=$(basename "$F" .tex)
OUT=/tmp/claude-0/test/$KITAP/b$NN
mkdir -p "$OUT"
cd "$KOK"
for i in 1 2; do
  rm -f "$OUT/test-bolum.pdf" "$OUT/test-bolum.log" "$OUT/test-bolum.out"
  xelatex -interaction=nonstopmode -output-directory="$OUT" \
    "\makeatletter\def\input@path{{$KITAP/}}\makeatother\def\BOLUMNO{$N}\def\BOLUMDOSYA{$DOSYA}\input{$KITAP/test-bolum}" >/dev/null 2>&1
done
LOG=$OUT/test-bolum.log
echo "== $KITAP b$NN ($DOSYA)"
echo "-- hatalar:";        grep -n -A2 '^!' "$LOG" | head -30
echo "-- tanımsız:";       grep -i 'undefined' "$LOG" | grep -v -i font | sort -u | head -10
echo "-- taşma >10pt:";    grep 'Overfull \\hbox' "$LOG" | awk '{v=$3; gsub(/[()pt]/,"",v); if (v+0>10) print}' | head -10
echo "-- sayfa:";          pdfinfo "$OUT/test-bolum.pdf" 2>/dev/null | grep Pages || echo "PDF YOK"
