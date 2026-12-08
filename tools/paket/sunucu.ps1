# Basit yerel web sunucusu (Windows PowerShell). Bu klasördeki dosyaları http://localhost:8642/ adresinde sunar.
$kok = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8642
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$port/")
$l.Start()
Write-Host "Sunucu çalışıyor: http://localhost:$port/  (kapatmak için bu pencereyi kapatın)"
Start-Process "http://localhost:$port/"
$tur = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.mjs'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
  '.json'='application/json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.webmanifest'='application/manifest+json'; '.txt'='text/plain; charset=utf-8' }
while ($l.IsListening) {
  $c = $l.GetContext()
  $yol = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
  if ($yol -eq '' -or $yol.EndsWith('/')) { $yol += 'index.html' }
  $dosya = Join-Path $kok $yol
  if ((Test-Path $dosya -PathType Leaf) -and ([IO.Path]::GetFullPath($dosya).StartsWith($kok))) {
    $b = [IO.File]::ReadAllBytes($dosya)
    $u = [IO.Path]::GetExtension($dosya).ToLower()
    if ($tur.ContainsKey($u)) { $c.Response.ContentType = $tur[$u] }
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else { $c.Response.StatusCode = 404 }
  $c.Response.Close()
}
