-- Public drop map: every board that's been dropped, where it traveled (city level only), and the @s owners chose to show.
-- No hiding spots, no names, no exact pins. Boards with a future drop day stay hidden.
create or replace function drops_public() returns json
language sql security definer set search_path = public stable as $$
  select coalesce(json_agg(json_build_object(
    'id', d.id, 'title', d.title, 'dropped_at', d.dropped_at,
    'taps', coalesce((select json_agg(json_build_object(
        'at', date_trunc('hour', t.created_at), 'city', t.city,
        'lat', round(t.lat::numeric, 1), 'lon', round(t.lon::numeric, 1)) order by t.created_at)
      from drop_taps t where t.board = d.id), '[]'::json),
    'owners', coalesce((select json_agg(json_build_object(
        'n', o.n, 'at', o.created_at, 'ig', case when o.show_public then o.ig end,
        'city', (select city from drop_taps t where t.id = o.tap)) order by o.n)
      from (select c.*, row_number() over (order by c.created_at) n from drop_claims c where c.board = d.id) o), '[]'::json)
  ) order by d.id), '[]'::json)
  from drops d where d.dropped_at <= now();
$$;
revoke all on function drops_public() from public;
grant execute on function drops_public() to anon, authenticated;
