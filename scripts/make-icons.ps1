Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'public\icons'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function New-RoundedPath([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Add-RunwayMark($g, [single]$cx, [single]$cy, [single]$size) {
  $k = $size / 48
  $ox = $cx - ($size / 2)
  $oy = $cy - ($size / 2)

  $surface = New-Object System.Drawing.Drawing2D.GraphicsPath
  $surface.AddPolygon(@(
    (New-Object System.Drawing.PointF(($ox + 15.5 * $k), ($oy + 13.5 * $k))),
    (New-Object System.Drawing.PointF(($ox + 32.5 * $k), ($oy + 13.5 * $k))),
    (New-Object System.Drawing.PointF(($ox + 27.6 * $k), ($oy + 37 * $k))),
    (New-Object System.Drawing.PointF(($ox + 20.4 * $k), ($oy + 37 * $k)))
  ))
  $surfaceBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(46, 255, 255, 255))
  $g.FillPath($surfaceBrush, $surface)

  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(232, 255, 255, 255), ([single](3.4 * $k)))
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawLine($pen, ($ox + 15.5 * $k), ($oy + 13.5 * $k), ($ox + 32.5 * $k), ($oy + 13.5 * $k))

  $dashPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(220, 255, 255, 255), ([single](2.7 * $k)))
  $dashPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $dashPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  foreach ($y in @(18.4, 24.9, 31.4)) {
    $g.DrawLine($dashPen, ($ox + 24 * $k), ($oy + $y * $k), ($ox + 24 * $k), ($oy + ($y + 3.1) * $k))
  }

  $dotBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 169, 255, 189))
  $dot = 3.1 * $k
  $g.FillEllipse($dotBrush, ($ox + 24 * $k - $dot), ($oy + 13.5 * $k - $dot), ($dot * 2), ($dot * 2))
}

function New-Icon([int]$size, [string]$file, [bool]$maskable) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect,
    [System.Drawing.Color]::FromArgb(88, 178, 255),
    [System.Drawing.Color]::FromArgb(0, 98, 196),
    45
  )

  if ($maskable) {
    $g.FillRectangle($brush, $rect)
  } else {
    $radius = [single]($size * 0.22)
    $path = New-RoundedPath 0 0 $size $size $radius
    $g.FillPath($brush, $path)
  }

  $markSize = if ($maskable) { $size * 0.52 } else { $size * 0.8 }
  Add-RunwayMark $g ($size / 2) ($size / 2) $markSize

  $path = Join-Path $outDir $file
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
  Write-Output "wrote $file"
}

New-Icon 192 'icon-192.png' $false
New-Icon 512 'icon-512.png' $false
New-Icon 512 'maskable-512.png' $true
New-Icon 180 'apple-touch-icon.png' $false
