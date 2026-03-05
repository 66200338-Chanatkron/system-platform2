# ==========================================
# ส่วนที่ 1: ตั้งค่าตัวแปร (Configuration)
# ==========================================
$ContainerName = "drammie_postgres"   # ชื่อ Container ของ Database
$DbUser        = "pguser"             # ชื่อ Username ของ Database
$DbName        = "mypgdb"             # ชื่อ Database ที่ต้องการ Backup
$DbPassword    = "pgpassword"         # รหัสผ่านของ Database
$BackupDir     = Join-Path $PSScriptRoot "backups"  # โฟลเดอร์ที่จะเก็บไฟล์ Backup
$Date          = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$BackupFile    = Join-Path $BackupDir "$DbName-$Date.sql"
$RetentionDays = 7                    # จำนวนวันที่ต้องการเก็บไฟล์ย้อนหลัง

# ==========================================
# ส่วนที่ 2: เริ่มกระบวนการ Backup
# ==========================================
Write-Host "Starting database backup for $DbName..."

# สร้างโฟลเดอร์เก็บ Backup ถ้ายังไม่มี
if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir | Out-Null
}

# สั่งรันคำสั่ง pg_dump ผ่าน Docker
# เราจะตั้งค่า PGPASSWORD เป็น Environment Variable ชั่วคราวในเซสชันนี้
$env:PGPASSWORD = $DbPassword
docker exec -t $ContainerName pg_dump -U $DbUser $DbName > $BackupFile

# ตรวจสอบว่า Backup สำเร็จไหม
if ($LASTEXITCODE -eq 0) {
    Write-Host "Backup successfully created: $BackupFile"
    
    # บีบอัดไฟล์ (Optional but recommended)
    Write-Host "Compressing backup file..."
    Compress-Archive -Path $BackupFile -DestinationPath "$BackupFile.zip" -Force
    Remove-Item $BackupFile
    Write-Host "Compressed: $BackupFile.zip"
} else {
    Write-Warning "Error: Database backup failed!"
    exit 1
}

# ==========================================
# ส่วนที่ 3: ลบไฟล์เก่าทิ้ง (Housekeeping)
# ==========================================
Write-Host "Cleaning up backups older than $RetentionDays days..."
$LimitDate = (Get-Date).AddDays(-$RetentionDays)
Get-ChildItem -Path $BackupDir -Filter "*.sql.zip" | Where-Object { $_.LastWriteTime -lt $LimitDate } | Remove-Item -Force

Write-Host "Backup process completed."
