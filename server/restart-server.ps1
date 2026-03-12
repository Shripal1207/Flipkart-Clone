# Stop any process using port 5000, then start the backend (so latest code runs and stock reduces on order)
$conn = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -First 1
if ($conn) {
  Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 1
}
Set-Location $PSScriptRoot
node index.js
