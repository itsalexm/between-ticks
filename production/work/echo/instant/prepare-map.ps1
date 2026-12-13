$ErrorActionPreference='Stop'
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
function Extract-EarthTile ([string]$InputFile,[int]$Left,[int]$Width,[string]$OutputFile) {
 $source=[IO.File]::OpenRead((Resolve-Path -LiteralPath $InputFile).Path)
 try {
  $decoder=[Windows.Media.Imaging.JpegBitmapDecoder]::new($source,[Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,[Windows.Media.Imaging.BitmapCacheOption]::OnDemand)
  $crop=[Windows.Int32Rect]::new($Left,9600,$Width,4320)
  $mask=[Windows.Media.Imaging.CroppedBitmap]::new($decoder.Frames[0],$crop)
  $writer=[Windows.Media.Imaging.PngBitmapEncoder]::new()
  $writer.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($mask))
  $file=[IO.File]::Create((Join-Path $PWD $OutputFile))
  try { $writer.Save($file) } finally {$file.Close()}
 }finally{ $source.Close() }
}
Extract-EarthTile 'instant/work/blackMarble0.jpg' 19440 2160 'instant/work/northern-plains.png'
[GC]::Collect()
Extract-EarthTile 'instant/work/blackMarble1.jpg' 0 6000 'instant/work/northeast.png'
../package/ffmpeg.exe -loglevel error -y -i 'instant/work/northern-plains.png' -i 'instant/work/northeast.png' -filter_complex "hstack=2" -q:v 1 -frames:v 1 instant/work/twilight.jpg
Get-ChildItem instant/work -Filter 'twilight*'
