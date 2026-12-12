-- Execute via psql connected directly as the dedicated HOMOLOGATION reader.
-- No passwords, production data, migrations or session impersonation.
\set ON_ERROR_STOP on
BEGIN READ ONLY;
SET LOCAL search_path = pg_catalog;
SET LOCAL row_security = on;
DO $check$
BEGIN
 IF current_user <> 'sie_cpc_analytics_reader' OR session_user <> current_user THEN
   RAISE EXCEPTION 'Wrong authenticated role';
 END IF;
 IF current_setting('transaction_read_only') <> 'on' OR current_setting('row_security') <> 'on' THEN
   RAISE EXCEPTION 'Read-only guard failed';
 END IF;
 IF NOT EXISTS (
   SELECT 1 FROM pg_roles r WHERE r.rolname=current_user AND r.rolcanlogin
   AND NOT (r.rolsuper OR r.rolbypassrls OR r.rolcreaterole OR r.rolcreatedb OR r.rolreplication)
   AND NOT EXISTS (SELECT 1 FROM pg_auth_members m WHERE m.member=r.oid)
 ) THEN RAISE EXCEPTION 'Unexpected role attributes'; END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_stat_ssl WHERE pid=pg_backend_pid() AND ssl) THEN
   RAISE EXCEPTION 'Backend TLS not verified';
 END IF;
 IF has_table_privilege(current_user,'analytics_v3_fixture.monthly_test','INSERT,UPDATE,DELETE,TRUNCATE')
 OR has_any_column_privilege(current_user,'analytics_v3_fixture.monthly_test','INSERT,UPDATE')
 OR has_column_privilege(current_user,'analytics_v3_fixture.monthly_test','internal_note','SELECT')
 OR has_schema_privilege(current_user,'analytics_v3_fixture','CREATE') THEN
   RAISE EXCEPTION 'Unexpected fixture privilege';
 END IF;
 IF (SELECT count(month_start) FROM analytics_v3_fixture.monthly_test) <> 2
 OR (SELECT sum(records) FROM analytics_v3_fixture.monthly_test) <> 45 THEN
   RAISE EXCEPTION 'Unexpected synthetic fixture';
 END IF;
END $check$;
SELECT 'PASS' AS connection_check, current_user AS authenticated_reader,
       count(month_start) AS visible_rows, sum(records) AS synthetic_sum
FROM analytics_v3_fixture.monthly_test;
ROLLBACK;
