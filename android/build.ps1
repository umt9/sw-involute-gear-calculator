[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [string] $OutputPath,

    [Parameter(Mandatory)]
    [string] $KeyStore,

    [string] $KeyAlias = 'gearcalculator',
    [string] $SdkRoot = $env:ANDROID_HOME,
    [string] $JdkHome = $env:JAVA_HOME,
    [string] $BuildToolsVersion = '35.0.0'
)

$ErrorActionPreference = 'Stop'

function Invoke-Tool {
    param([string] $ToolPath, [string[]] $Arguments)

    & $ToolPath @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$(Split-Path -Leaf $ToolPath) failed with exit code $LASTEXITCODE"
    }
}

if (-not $SdkRoot -or -not $JdkHome) {
    throw 'Set ANDROID_HOME and JAVA_HOME, or pass -SdkRoot and -JdkHome.'
}
$env:JAVA_HOME = (Resolve-Path -LiteralPath $JdkHome).Path
$androidJar = (Resolve-Path -LiteralPath (Join-Path $SdkRoot 'platforms/android-35/android.jar')).Path
$tools = (Resolve-Path -LiteralPath (Join-Path $SdkRoot "build-tools/$BuildToolsVersion")).Path
$signingKey = (Resolve-Path -LiteralPath $KeyStore).Path
$apkDestination = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputPath)

$buildRoot = Join-Path $PSScriptRoot "build/$([guid]::NewGuid())"
$assets = Join-Path $buildRoot 'assets'
$generated = Join-Path $buildRoot 'generated'
$classes = Join-Path $buildRoot 'classes'
$dex = Join-Path $buildRoot 'dex'
New-Item -ItemType Directory -Path $assets, $generated, $classes, $dex -Force | Out-Null

$web = Join-Path (Split-Path -Parent $PSScriptRoot) 'docs'
foreach ($name in 'index.html', 'style.css', 'app.js', 'shell.js', 'theme.js') {
    Copy-Item -LiteralPath (Join-Path $web $name) -Destination $assets
}

$resources = Join-Path $buildRoot 'resources.zip'
$unsigned = Join-Path $buildRoot 'unsigned.apk'
$aligned = Join-Path $buildRoot 'aligned.apk'
$signed = Join-Path $buildRoot 'signed.apk'
$jar = Join-Path $buildRoot 'classes.jar'
$aapt = Join-Path $tools 'aapt2.exe'
$zipalign = Join-Path $tools 'zipalign.exe'
$apksigner = Join-Path $tools 'apksigner.bat'

Invoke-Tool $aapt @('compile', '--dir', (Join-Path $PSScriptRoot 'res'), '-o', $resources)
Invoke-Tool $aapt @('link', '-I', $androidJar, '--manifest', (Join-Path $PSScriptRoot 'AndroidManifest.xml'),
    '--java', $generated, '-A', $assets, '-o', $unsigned, $resources)

$sources = @(Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'src'), $generated -Recurse -Filter '*.java' -File)
$javacArguments = @('--release', '8', '-encoding', 'UTF-8', '-classpath', $androidJar, '-d', $classes)
Invoke-Tool (Join-Path $env:JAVA_HOME 'bin/javac.exe') ($javacArguments + $sources.FullName)
Invoke-Tool (Join-Path $env:JAVA_HOME 'bin/jar.exe') @('--create', '--file', $jar, '-C', $classes, '.')
Invoke-Tool (Join-Path $tools 'd8.bat') @('--release', '--min-api', '26', '--lib', $androidJar, '--output', $dex, $jar)
Invoke-Tool (Join-Path $env:JAVA_HOME 'bin/jar.exe') @('--update', '--file', $unsigned, '-C', $dex, 'classes.dex')
Invoke-Tool $zipalign @('-f', '4', $unsigned, $aligned)

$signArguments = @('sign', '--ks', $signingKey, '--ks-key-alias', $KeyAlias, '--out', $signed)
if ($env:GEAR_APK_STORE_PASSWORD) {
    $signArguments += @('--ks-pass', 'env:GEAR_APK_STORE_PASSWORD')
}
if ($env:GEAR_APK_KEY_PASSWORD) {
    $signArguments += @('--key-pass', 'env:GEAR_APK_KEY_PASSWORD')
}
Invoke-Tool $apksigner ($signArguments + $aligned)
Invoke-Tool $apksigner @('verify', '--verbose', $signed)
Invoke-Tool $zipalign @('-c', '4', $signed)

New-Item -ItemType Directory -Path (Split-Path -Parent $apkDestination) -Force | Out-Null
Copy-Item -LiteralPath $signed -Destination $apkDestination -Force
Get-Item -LiteralPath $apkDestination
