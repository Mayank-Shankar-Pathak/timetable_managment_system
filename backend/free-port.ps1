# Script to free port 5000 (or any port)
param(
    [int]$Port = 5000
)

Write-Host "Checking for processes using port $Port..." -ForegroundColor Cyan

$connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue

if ($connections) {
    $processes = $connections | ForEach-Object {
        $proc = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue
        if ($proc) {
            [PSCustomObject]@{
                PID = $proc.Id
                Name = $proc.ProcessName
                Path = $proc.Path
            }
        }
    } | Sort-Object -Unique -Property PID
    
    if ($processes) {
        Write-Host "`nFound processes using port ${Port}:" -ForegroundColor Yellow
        $processes | Format-Table -AutoSize
        
        $processIds = $processes.PID | Sort-Object -Unique
        Write-Host "Stopping processes..." -ForegroundColor Cyan
        foreach ($processId in $processIds) {
            try {
                Stop-Process -Id $processId -Force
                Write-Host "  Stopped process $processId" -ForegroundColor Green
            } catch {
                Write-Host "  Failed to stop process $processId : $_" -ForegroundColor Red
            }
        }
        Write-Host "`nPort ${Port} is now free!" -ForegroundColor Green
    } else {
        Write-Host "No processes found to stop." -ForegroundColor Yellow
    }
} else {
    Write-Host "✅ Port $Port is already free!" -ForegroundColor Green
}

