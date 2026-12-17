BEGIN;
CREATE TABLE IF NOT EXISTS public.vitalia_players (
    user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    state jsonb NOT NULL DEFAULT '{}',
    revision bigint NOT NULL DEFAULT 0,
    last_seen date NOT NULL
);
CREATE TABLE IF NOT EXISTS public.vitalia_guilds (
    team bigint PRIMARY KEY,
    state jsonb NOT NULL DEFAULT '{}',
    revision bigint NOT NULL DEFAULT 0
);
ALTER TABLE public.vitalia_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vitalia_guilds ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vitalia_players, public.vitalia_guilds FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.vitalia_players, public.vitalia_guilds TO service_role;

-- The API computes one transition. Recheck all inputs before committing it.
CREATE OR REPLACE FUNCTION public.fitbreak_vitalia(
    p_user uuid, p_expected text DEFAULT NULL, p_player jsonb DEFAULT NULL,
    p_guild jsonb DEFAULT NULL, p_delta integer DEFAULT 0
) RETURNS jsonb LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    today date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    day_key text := (ARRAY['Sun','Mon','Tue','Wed','Thu','Fri','Sat'])[extract(dow FROM today)::int+1];
    member public.stats%ROWTYPE;
    hero public.vitalia_players%ROWTYPE;
    guild public.vitalia_guilds%ROWTYPE;
    snapshot jsonb;
    tag text;
    planned text[];
    done text[];
    active_count integer;
BEGIN
    SELECT * INTO member FROM public.stats WHERE user_id=p_user FOR UPDATE;
    IF member.team IS NULL THEN RAISE SQLSTATE 'PT404'; END IF;
    INSERT INTO public.vitalia_players(user_id,last_seen) VALUES(p_user,today)
      ON CONFLICT (user_id) DO UPDATE SET last_seen=today WHERE public.vitalia_players.last_seen<>today;
    INSERT INTO public.vitalia_guilds(team) VALUES(member.team) ON CONFLICT DO NOTHING;
    SELECT * INTO hero FROM public.vitalia_players WHERE user_id=p_user FOR UPDATE;
    SELECT * INTO guild FROM public.vitalia_guilds WHERE team=member.team FOR UPDATE;
    SELECT count(*) INTO active_count FROM public.vitalia_players v JOIN public.stats s USING(user_id)
      WHERE s.team=member.team AND v.last_seen>today-7;
    SELECT array_agg(DISTINCT coalesce(e->>'exercise',e->>'name')) INTO planned
      FROM public.user_schedules s
      CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(to_jsonb(s.workout_schedule)->day_key)='array'
        THEN to_jsonb(s.workout_schedule)->day_key ELSE '[]'::jsonb END) slots(slot)
      CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(slot->'exercises')='array'
        THEN slot->'exercises' ELSE '[]'::jsonb END) exercises(e)
      WHERE s.user_id=p_user AND coalesce(e->>'exercise',e->>'name','')<>'';
    SELECT array_agg(DISTINCT exercise_id) INTO done FROM public.exercise_logs
      WHERE user_id=p_user AND completed_at >= (today::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
        AND completed_at < ((today+1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh');
    snapshot := jsonb_build_object('day',today,'team',member.team,'active',active_count,
      'coins',coalesce(member.coins,0),'pr',hero.revision,'gr',guild.revision,
      'rest',planned IS NULL,'trained',coalesce(planned <@ done,false),
      'pause',coalesce('mini_break_task'=ANY(done),false));
    tag := md5(snapshot::text);
    IF p_expected IS NULL THEN
        RETURN snapshot || jsonb_build_object('tag',tag,'player',hero.state,'guild',guild.state);
    END IF;
    IF tag<>p_expected OR coalesce(member.coins,0)+p_delta<0 THEN RAISE SQLSTATE 'PT409'; END IF;
    UPDATE public.vitalia_players SET state=p_player, revision=revision+1 WHERE user_id=p_user;
    IF guild.state IS DISTINCT FROM p_guild THEN
        UPDATE public.vitalia_guilds SET state=p_guild,revision=revision+1 WHERE team=member.team;
    END IF;
    IF p_delta<>0 THEN UPDATE public.stats SET coins=coalesce(coins,0)+p_delta WHERE user_id=p_user; END IF;
    RETURN jsonb_build_object('saved',true);
END;
$$;
REVOKE ALL ON FUNCTION public.fitbreak_vitalia(uuid,text,jsonb,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fitbreak_vitalia(uuid,text,jsonb,jsonb,integer) TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
