# LifeLink - one-click starter for Windows.
# Run it by double-clicking START-LIFELINK.bat (that file calls this one).
# Pehli baar: packages install karta hai, MongoDB Atlas link poochta hai, server\.env banata hai,
# demo data daalta hai. Uske baad: seedha app start karke browser khol deta hai.

$ErrorActionPreference = "Continue"
Set-Location -LiteralPath $PSScriptRoot
$Host.UI.RawUI.WindowTitle = "LifeLink"

function Say([string]$text, [string]$color = "White") { Write-Host $text -ForegroundColor $color }

Say ""
Say "  ==============================" Red
Say "        LifeLink  starter       " Red
Say "  ==============================" Red
Say ""

# ---------------------------------------------------------------
# 1. Node.js check
# ---------------------------------------------------------------
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Say "[X] Node.js install nahi hai." Yellow
    Say "    Browser mein nodejs.org khul raha hai - 'LTS' wala download karke install karo,"
    Say "    phir computer restart karke ye file dobara double-click karo."
    Start-Process "https://nodejs.org/en/download"
    exit 1
}
$nodeMajor = [int]((node -v).TrimStart("v").Split(".")[0])
if ($nodeMajor -lt 18) {
    Say "[X] Node.js purana hai ($(node -v)). nodejs.org se naya 'LTS' version install karo." Yellow
    Start-Process "https://nodejs.org/en/download"
    exit 1
}

# ---------------------------------------------------------------
# 2. Packages install (sirf pehli baar)
# ---------------------------------------------------------------
if (-not (Test-Path "node_modules") -or -not (Test-Path "server\node_modules") -or -not (Test-Path "client\node_modules")) {
    Say "[1/3] Packages install ho rahe hain... (pehli baar 2-3 minute lagenge)" Cyan
    npm.cmd run install-all
    if ($LASTEXITCODE -ne 0) {
        Say "[X] Install fail hua. Internet check karo aur file dobara chalao." Yellow
        exit 1
    }
}

# ---------------------------------------------------------------
# 3. MongoDB Atlas link -> server\.env (sirf pehli baar)
# ---------------------------------------------------------------
$envFile = Join-Path $PSScriptRoot "server\.env"
$firstRun = $false

if (-not (Test-Path $envFile)) {
    Say ""
    Say "[2/3] Ab MongoDB Atlas ka link chahiye." Cyan
    Say "      Atlas website -> apna Cluster -> 'Connect' -> 'Drivers' -> link copy karo."
    Say "      (Link 'mongodb+srv://' se shuru hota hai)"
    Say ""
    do {
        $uri = (Read-Host "      Link yahan paste karo (right-click = paste), phir Enter").Trim().Trim('"')
        $ok = $uri -match '^mongodb(\+srv)?://'
        if (-not $ok) { Say "      Ye sahi link nahi lag raha. Dobara paste karo." Yellow }
    } until ($ok)

    # Link mein <password> likha ho to asli password maang lo
    if ($uri -match '<db_password>|<password>') {
        $pw = Read-Host "      Apne Atlas database user ka password type karo"
        $uri = $uri -replace '<db_password>|<password>', [uri]::EscapeDataString($pw)
    }

    # Database ka naam "lifelink" rakho (agar link mein koi naam nahi hai)
    if ($uri -match '^(mongodb(\+srv)?://[^/]+)/?(\?.*)?$') {
        $uri = $Matches[1] + "/lifelink" + $Matches[3]
    }

    # JWT secret apne aap random bana do
    $bytes = New-Object byte[] 48
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $secret = ($bytes | ForEach-Object { $_.ToString("x2") }) -join ""

    $content = "MONGO_URI=""$uri""`nJWT_SECRET=$secret`nJWT_EXPIRES_IN=7d`nPORT=5000`nCLIENT_URL=http://localhost:5173`nNODE_ENV=development`n"
    [IO.File]::WriteAllText($envFile, $content)
    $firstRun = $true
    Say "      server\.env ban gayi." Green
}

# ---------------------------------------------------------------
# 4. Pehli baar: connection test + demo accounts
# ---------------------------------------------------------------
if ($firstRun) {
    Say ""
    Say "[3/3] Database se connect karke demo data daal rahe hain... (30 sec tak lag sakte hain)" Cyan
    npm.cmd run seed
    if ($LASTEXITCODE -ne 0) {
        Remove-Item $envFile -ErrorAction SilentlyContinue
        Say ""
        Say "[X] MongoDB se connect nahi hua. Ye 2 cheezein check karo:" Yellow
        Say "    1. Atlas -> 'Network Access' -> 'Add IP Address' -> 'Add Current IP Address' -> Confirm"
        Say "    2. Password sahi tha? (Atlas -> 'Database Access' mein Edit karke naya password set kar sakte ho)"
        Say "    Phir START-LIFELINK.bat dobara chalao - link dobara poochega."
        exit 1
    }
}

# ---------------------------------------------------------------
# 5. Start!
# ---------------------------------------------------------------
Say ""
Say "LifeLink start ho raha hai... browser apne aap khul jayega (http://localhost:5173)" Green
Say ""
Say "  Demo login (sahi role chun kar login karna):" White
Say "    Patient  : patient@lifelink.demo  /  patient123" Gray
Say "    Donor    : donor@lifelink.demo    /  donor123" Gray
Say "    Hospital : pgi@lifelink.demo      /  Hospital@123" Gray
Say ""
Say "  Band karna ho to ye kaali window close kar do." Gray
Say ""

Start-Process cmd -ArgumentList '/c timeout /t 10 >nul & start "" http://localhost:5173' -WindowStyle Hidden
npm.cmd run dev
