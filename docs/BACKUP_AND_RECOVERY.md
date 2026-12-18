# Neon PostgreSQL Backup and Recovery

LifeSync AI uses `DATABASE_URL` to connect to Neon PostgreSQL in production. Never place real
credentials in documentation, source control, screenshots, or support requests.

## Create a logical backup

Use a machine with PostgreSQL client tools installed and a local environment variable containing
the Neon connection string:

```bash
export DATABASE_URL='postgresql://...'
pg_dump --format=custom --no-owner --no-privileges "$DATABASE_URL" \
  --file="lifesync-$(date +%Y%m%d-%H%M%S).dump"
```

Store the dump in an encrypted location with restricted access. The database URL is a secret.

## Verify a backup

```bash
pg_restore --list lifesync-YYYYMMDD-HHMMSS.dump
```

The listing should include the expected LifeSync tables.

## Restore to a new Neon database

Create a new Neon database and obtain its connection string. Do not restore over a live database
unless the service is stopped and a restore has been approved.

```bash
export RESTORE_DATABASE_URL='postgresql://...'
pg_restore --clean --if-exists --no-owner --no-privileges \
  --dbname="$RESTORE_DATABASE_URL" lifesync-YYYYMMDD-HHMMSS.dump
```

After restore:

1. Set `DATABASE_URL` in the Render backend environment to the new connection string.
2. Redeploy the backend.
3. Verify `GET /health` reports `"database":"connected"`.
4. Test registration/login and a private user record.
5. Confirm the public community report list and tracking codes.

## Recovery limits

Logical backups are point-in-time snapshots only at the time of the dump. Neon plan features,
retention periods, and restore behavior can change. Confirm the active Neon plan's restore
options in the Neon dashboard before relying on them.
