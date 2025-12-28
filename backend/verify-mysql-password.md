# Verify MySQL Password

The password is being read correctly from .env, but MySQL is rejecting it. This means either:
1. The password is incorrect
2. The MySQL root user has a different password

## Steps to Fix:

### Option 1: Verify Password with MySQL Command Line

Open PowerShell or Command Prompt and try:

```bash
mysql -u root -p
```

When prompted, enter your password: `Mak_pat&04`

If this works, the password is correct and we need to check the connection code.
If this fails, the password is incorrect.

### Option 2: Reset MySQL Root Password

If you've forgotten the password or it's different:

1. Stop MySQL service:
   ```powershell
   net stop MySQL80
   ```
   (Replace MySQL80 with your MySQL service name - check with `Get-Service *mysql*`)

2. Start MySQL in safe mode (skip grant tables):
   ```bash
   mysqld --skip-grant-tables --console
   ```

3. In another terminal, connect without password:
   ```bash
   mysql -u root
   ```

4. Reset the password:
   ```sql
   ALTER USER 'root'@'localhost' IDENTIFIED BY 'Mak_pat&04';
   FLUSH PRIVILEGES;
   EXIT;
   ```

5. Restart MySQL service normally

### Option 3: Create a New MySQL User

If you can connect to MySQL, create a dedicated user:

```sql
CREATE USER 'timetable_user'@'localhost' IDENTIFIED BY 'Mak_pat&04';
GRANT ALL PRIVILEGES ON college_timetable.* TO 'timetable_user'@'localhost';
FLUSH PRIVILEGES;
```

Then update your .env file:
```
DB_USER=timetable_user
DB_PASSWORD=Mak_pat&04
```

