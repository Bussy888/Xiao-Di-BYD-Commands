Add-Type -AssemblyName System.Drawing
$iconDirectory = Join-Path $PSScriptRoot '../public/icons'
New-Item -ItemType Directory -Path $iconDirectory -Force | Out-Null
foreach ($size in @(192, 512)) {
  $bitmap = New-Object System.Drawing.Bitmap($size, $size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#020617'))
  $scale = $size / 512.0
  $graphics.ScaleTransform($scale, $scale)
  $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#103342'))
  $graphics.FillEllipse($brush, 64, 64, 384, 384)
  $pen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#67e8f9'), 17)
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $graphics.DrawArc($pen, 210, 135, 92, 92, 180, 180)
  $graphics.DrawLine($pen, 210, 181, 210, 251)
  $graphics.DrawLine($pen, 302, 181, 302, 251)
  $graphics.DrawArc($pen, 210, 205, 92, 92, 0, 180)
  $graphics.DrawArc($pen, 172, 178, 168, 168, 0, 180)
  $graphics.DrawLine($pen, 256, 346, 256, 394)
  $graphics.DrawLine($pen, 214, 394, 298, 394)
  $bitmap.Save((Join-Path $iconDirectory "icon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  if ($size -eq 512) { $bitmap.Save((Join-Path $iconDirectory 'maskable-512.png'), [System.Drawing.Imaging.ImageFormat]::Png) }
  $pen.Dispose()
  $brush.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}
