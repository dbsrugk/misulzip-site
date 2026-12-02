-- 013: 건의함 답변. 건의를 보낸 사람(같은 기기의 열쇠)만 자기 건의와 운영자의 답변을 볼 수 있어요. 다른 사람에게는 지금처럼 아무것도 보이지 않아요.
-- Additive only: four new columns, four new functions, and one more field in the admin list. Applied 2026-12-02 at the owner's request.
alter table hwasil.suggestions
  add column if not exists owner    text,                            -- who sent it (hash of the device key); null for notes sent before this change
  add column if not exists reply    text,
  add column if not exists reply_at timestamptz,
  add column if not exists seen     boolean not null default false;  -- the sender has read the reply
create index if not exists suggestions_owner on hwasil.suggestions (owner, at desc) where owner is not null;

-- leave a note, remembering who sent it so that a reply can find its way back (the three-argument form stays for pages loaded before this change)
create or replace function public.hwasil_suggest(code text, nm text, body text, token text) returns void
language plpgsql security definer set search_path = '' as $$
declare o text;
begin
  perform hwasil._ok(code); o := hwasil._owner(token);
  if body is null or length(btrim(body)) < 1 or length(body) > 500 then raise exception 'invalid_argument'; end if;
  if (select count(*) from hwasil.suggestions s where s.at > now() - interval '1 minute') >= 20 then raise exception 'quota_exceeded'; end if;
  insert into hwasil.suggestions(nm, body, owner) values (left(coalesce(nm, ''), 12), btrim(body), o);
end $$;

-- my own notes and the answers to them (newest first)
create or replace function public.hwasil_my_suggestions(code text, token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o text;
begin
  perform hwasil._ok(code); o := hwasil._owner(token);
  return coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'at', s.at, 'body', s.body, 'reply', s.reply, 'reply_at', s.reply_at, 'seen', s.seen) order by s.at desc)
                   from (select * from hwasil.suggestions q where q.owner = o order by q.at desc limit 20) s), '[]'::jsonb);
end $$;

-- I have read the answers
create or replace function public.hwasil_suggestions_seen(code text, token text) returns void
language plpgsql security definer set search_path = '' as $$
declare o text;
begin
  perform hwasil._ok(code); o := hwasil._owner(token);
  update hwasil.suggestions s set seen = true where s.owner = o and s.reply is not null and not s.seen;
end $$;

-- admin: answer a note (an empty answer takes the answer away); answering also marks it handled
create or replace function public.hwasil_admin_suggestion_reply(code text, pw text, sid bigint, reply text) returns void
language plpgsql security definer set search_path = '' as $$
declare r text := nullif(btrim(left(coalesce(reply, ''), 500)), '');
begin
  perform hwasil._ok(code); perform hwasil._admin(pw);
  update hwasil.suggestions s set reply = r, reply_at = case when r is null then null else now() end, seen = false, done = (r is not null) or s.done
   where s.id = sid and s.owner is not null;
  if not found then raise exception 'invalid_argument'; end if;
end $$;

-- admin: the list now also carries the answer, and whether the note can be answered at all
create or replace function public.hwasil_admin_suggestions(code text, pw text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform hwasil._ok(code); perform hwasil._admin(pw);
  return coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'at', s.at, 'nm', s.nm, 'body', s.body, 'done', s.done, 'reply', s.reply, 'reply_at', s.reply_at, 'seen', s.seen, 'can', s.owner is not null) order by s.at desc)
                   from (select * from hwasil.suggestions order by at desc limit 100) s), '[]'::jsonb);
end $$;

grant execute on function public.hwasil_suggest(text, text, text, text), public.hwasil_my_suggestions(text, text), public.hwasil_suggestions_seen(text, text),
  public.hwasil_admin_suggestion_reply(text, text, bigint, text) to anon, authenticated;
