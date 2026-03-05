#!/bin/bash
# ==========================================
# ส่วนที่ 1: ตั้งค่าตัวแปร (Configuration)
# ==========================================
CONTAINER_NAME="drammie_postgres"   # ชื่อ Container ของ Database
DB_USER="pguser"                    # ชื่อ Username ของ Database
DB_NAME="mypgdb"                    # ชื่อ Database ที่ต้องการ Backup
DB_PASSWORD="pgpassword"            # รหัสผ่านของ Database
BACKUP_DIR="./backups"              # โฟลเดอร์ที่จะเก็บไฟล์ Backup (สัมพัทธ์กับสคริปต์)
DATE=$(date +"%Y-%m-%d_%H-%M-%S")   # รูปแบบชื่อไฟล์เป็น วัน-เดือน-ปี_เวลา
BACKUP_FILE="$BACKUP_DIR/$DB_NAME-$DATE.sql.gz"
RETENTION_DAYS=7                    # จำนวนวันที่ต้องการเก็บไฟล์ย้อนหลัง

# ==========================================
# ส่วนที่ 2: เริ่มกระบวนการ Backup
# ==========================================
echo "Starting database backup for $DB_NAME..."

# สร้างโฟลเดอร์เก็บ Backup ถ้ายังไม่มี
mkdir -p "$BACKUP_DIR"

# สั่งรันคำสั่ง pg_dump ผ่าน Docker และบีบอัดเป็น .gz
# ใช้ PGPASSWORD เพื่อไม่ให้ถามรหัสผ่าน
export PGPASSWORD=$DB_PASSWORD
docker exec -t $CONTAINER_NAME pg_dump -U $DB_USER $DB_NAME | gzip > "$BACKUP_FILE"

# ตรวจสอบว่า Backup สำเร็จไหม
if [ $? -eq 0 ]; then
    echo "Backup successfully created: $BACKUP_FILE"
else
    echo "Error: Database backup failed!"
    exit 1
fi

# ==========================================
# ส่วนที่ 3: ลบไฟล์เก่าทิ้ง (Housekeeping)
# ==========================================
echo "Cleaning up backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -type f -name "*.sql.gz" -mtime +$RETENTION_DAYS -exec rm {} \;

echo "Backup process completed."
