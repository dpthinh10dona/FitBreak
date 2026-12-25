-- Read only. One result set. No profile values, tokens or document contents.
WITH review AS (
  SELECT 'table' AS kind, c.oid::regclass::text AS object_name,
    jsonb_build_object(
      'rls', c.relrowsecurity,
      'anon_read', has_table_privilege('anon', c.oid, 'SELECT'),
      'anon_write', has_table_privilege('anon', c.oid, 'INSERT, UPDATE, DELETE, TRUNCATE'),
      'user_read', has_table_privilege('authenticated', c.oid, 'SELECT'),
      'user_write', has_table_privilege('authenticated', c.oid, 'INSERT, UPDATE, DELETE, TRUNCATE')
    ) AS settings
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname IN ('public','fitbreak_private') AND c.relkind IN ('r','p')
  UNION ALL
  SELECT 'policy', schemaname || '.' || tablename || '.' || policyname,
    jsonb_build_object('roles', roles, 'action', cmd, 'mode', permissive,
                       'using', qual, 'check', with_check)
  FROM pg_policies WHERE schemaname IN ('public','fitbreak_private','storage')
  UNION ALL
  SELECT 'rpc', p.oid::regprocedure::text,
    jsonb_build_object('definer', p.prosecdef,
      'anon', has_function_privilege('anon', p.oid, 'EXECUTE'),
      'authenticated', has_function_privilege('authenticated', p.oid, 'EXECUTE'),
      'service', has_function_privilege('service_role', p.oid, 'EXECUTE'))
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND (p.proname LIKE 'fitbreak\_%' OR p.proname = 'get_my_team_roster')
  UNION ALL
  SELECT 'bucket', id, jsonb_build_object('public', public, 'size_limit', file_size_limit,
                                          'types', allowed_mime_types)
  FROM storage.buckets
)
SELECT * FROM review ORDER BY kind, object_name;
