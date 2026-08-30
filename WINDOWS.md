# Run Meridian on Windows

Meridian runs locally on Windows 10 or Windows 11. It does not require a database, Docker, Python, WSL, or any paid API.

## One-time requirement

Install the current **Node.js LTS** release from [nodejs.org](https://nodejs.org/). Meridian requires Node.js 20 or newer. After installation, close and reopen PowerShell.

Confirm the installation:

```powershell
node --version
npm --version
```

## Fastest option: PowerShell

1. Download or clone this repository.
2. Open the repository folder in File Explorer.
3. Right-click inside the folder and choose **Open in Terminal**.
4. Run:

```powershell
powershell -ExecutionPolicy Bypass -File .\Start-Meridian.ps1
```

The launcher validates Node.js, checks the local installation, starts the server, waits for its health check, and opens **http://localhost:3000** in the default browser. Keep the PowerShell window open while using Meridian. Press **Ctrl+C** to stop it.

You can also double-click `Start-Meridian.cmd` from File Explorer.

## Manual option

If you prefer not to use the launcher:

```powershell
Set-Location "C:\path\to\International-Tax-Engine"
npm install
npm start
```

When PowerShell displays `server_started`, open [http://localhost:3000](http://localhost:3000). Stop the server with **Ctrl+C**.

## Launcher options

Use a different local port:

```powershell
.\Start-Meridian.ps1 -Port 8080
```

Do not open a browser automatically:

```powershell
.\Start-Meridian.ps1 -NoBrowser
```

Skip the npm installation check after the first run:

```powershell
.\Start-Meridian.ps1 -SkipInstall
```

## Windows troubleshooting

### Scripts are disabled

Use the one-time process-level bypass; it does not change the machine-wide execution policy:

```powershell
powershell -ExecutionPolicy Bypass -File .\Start-Meridian.ps1
```

### `node` is not recognized

Install Node.js LTS, then close **all** PowerShell windows and open a new one so the updated `PATH` is loaded.

### Port 3000 is already in use

Choose another port:

```powershell
powershell -ExecutionPolicy Bypass -File .\Start-Meridian.ps1 -Port 8080
```

### Windows Firewall prompt

Meridian is intended for local use. If Windows asks whether Node.js may accept network connections, you can keep public-network access disabled. Open the application through `localhost`, not by exposing it to the internet.
