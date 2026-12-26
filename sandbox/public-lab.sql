-- Run ONLY in a new isolated demonstration database, never in the portfolio/SOL database.
-- Runtime login role must exist (NO privileged role memberships) before applying.
begin;
do $$ begin
 if current_database() <> 'portfolio_lab' then raise exception 'Refusing migration outside dedicated portfolio_lab database'; end if;
end $$;
create schema if not exists portfolio_lab;
revoke all on schema portfolio_lab from public;
create table if not exists portfolio_lab.sessions (
 token_hash text primary key check(token_hash ~ '^[a-f0-9]{64}$'),
 expires timestamptz not null,
 calls_minute timestamptz not null,
 calls integer not null default 0
);
create table if not exists portfolio_lab.items (
 token_hash text references portfolio_lab.sessions on delete cascade,
 id text not null check(id in ('mic','camera','tripod')),
 name text not null, available integer not null check(available between 0 and 4),
 primary key(token_hash,id)
);
create table if not exists portfolio_lab.requests (
 token_hash text primary key references portfolio_lab.sessions on delete cascade,
 id uuid not null unique, item_id text not null, quantity integer not null check(quantity between 1 and 8),
 status text not null check(status in ('PENDING','APPROVED')),
 foreign key(token_hash,item_id) references portfolio_lab.items(token_hash,id)
);
create table if not exists portfolio_lab.buckets (
 key text not null, period timestamptz not null, calls integer not null check(calls>0),
 primary key(key,period)
);
revoke all on all tables in schema portfolio_lab from public, portfolio_lab_runtime;
create or replace function portfolio_lab.perform(
 p_claim text, p_new text, p_ip text, p_action text, p_item text, p_qty integer, p_request uuid
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 t timestamptz := statement_timestamp();
 minute_bucket timestamptz := date_trunc('minute',t);
 day_bucket timestamptz := date_trunc('day',t);
 n integer;
 sid text;
 new_session boolean := false;
 r portfolio_lab.requests%rowtype;
 status_code integer := 200;
 msg text := 'Read your isolated PostgreSQL records.';
 data jsonb;
begin
 if p_new is null or p_new !~ '^[a-f0-9]{64}$' or p_ip is null or p_ip !~ '^[a-f0-9]{64}$'
 or p_action is null or p_action not in ('state','request','approve','reset') then
   return jsonb_build_object('status',400,'error','Invalid operation.');
 end if;
 -- One short transaction at a time: hard bounds and atomic approval hold across function instances.
 perform pg_advisory_xact_lock(219643817, 812);
 delete from portfolio_lab.sessions where expires<=t;
 delete from portfolio_lab.buckets where period < day_bucket - interval '1 day';
 select calls into n from portfolio_lab.buckets where key='global-day' and period=day_bucket;
 if coalesce(n,0)>=3000 then return jsonb_build_object('status',429,'error','Daily demo limit reached. Try tomorrow.'); end if;
 select calls into n from portfolio_lab.buckets where key='global-minute' and period=minute_bucket;
 if coalesce(n,0)>=120 then return jsonb_build_object('status',429,'error','Demo is busy. Try again shortly.'); end if;
 -- Count ALL validated API calls, including rate-rejected individual clients.
 insert into portfolio_lab.buckets values ('global-day',day_bucket,1), ('global-minute',minute_bucket,1)
 on conflict(key,period) do update set calls=portfolio_lab.buckets.calls+1;
 select calls into n from portfolio_lab.buckets where key='ip:'||p_ip and period=minute_bucket;
 if coalesce(n,0)>=20 then return jsonb_build_object('status',429,'error','Too many demo requests. Try again in a minute.'); end if;
 insert into portfolio_lab.buckets values ('ip:'||p_ip,minute_bucket,1)
 on conflict(key,period) do update set calls=portfolio_lab.buckets.calls+1;
 select token_hash into sid from portfolio_lab.sessions where token_hash=p_claim;
 if sid is null then
   if p_action<>'state' then return jsonb_build_object('status',401,'error','Start or retry the sandbox first.'); end if;
   select count(*) into n from portfolio_lab.sessions;
   if n>=80 then return jsonb_build_object('status',429,'error','All demo sessions are in use. Try again shortly.'); end if;
   sid:=p_new;
   insert into portfolio_lab.sessions values(sid,t+interval '30 minutes',minute_bucket,0);
   insert into portfolio_lab.items values (sid,'mic','Wireless microphone',4),(sid,'camera','Demo camera',2),(sid,'tripod','Tripod',0);
   new_session:=true;
 end if;
 select calls into n from portfolio_lab.sessions where token_hash=sid and calls_minute=minute_bucket;
 if coalesce(n,0)>=20 then return jsonb_build_object('status',429,'error','Session request limit reached.'); end if;
 update portfolio_lab.sessions set calls=coalesce(n,0)+1,calls_minute=minute_bucket where token_hash=sid;
 select * into r from portfolio_lab.requests where token_hash=sid;
 if p_action='request' then
   if p_item is null or p_item not in ('mic','camera','tripod') or p_qty is null or p_qty not between 1 and 8
      then return jsonb_build_object('status',400,'error','Choose an item and a whole quantity from 1 to 8.');
   end if;
   if r.status='PENDING' then return jsonb_build_object('status',409,'error','Approve or reset the pending request first.'); end if;
   select available into n from portfolio_lab.items where token_hash=sid and id=p_item;
   if n<p_qty then return jsonb_build_object('status',409,'error','Not enough equipment available.'); end if;
   insert into portfolio_lab.requests values(sid,gen_random_uuid(),p_item,p_qty,'PENDING')
     on conflict(token_hash) do update set id=excluded.id,item_id=excluded.item_id,quantity=excluded.quantity,status='PENDING';
   status_code:=201; msg:='Validated input and inserted a pending PostgreSQL request. Stock unchanged.';
 elsif p_action='approve' then
   if r.id is null or p_request is null or r.id<>p_request then return jsonb_build_object('status',404,'error','Request not found in this session.'); end if;
   if r.status<>'PENDING' then return jsonb_build_object('status',409,'error','Request already approved.'); end if;
   update portfolio_lab.items set available=available-r.quantity where token_hash=sid and id=r.item_id and available>=r.quantity;
   if not found then return jsonb_build_object('status',409,'error','Available stock changed.'); end if;
   update portfolio_lab.requests set status='APPROVED' where token_hash=sid and id=r.id and status='PENDING';
   if not found then raise exception 'Approval invariant failed'; end if;
   msg:='Approved the request and decreased stock within one PostgreSQL transaction.';
 elsif p_action='reset' then
   delete from portfolio_lab.requests where token_hash=sid;
   update portfolio_lab.items set available=case id when 'mic' then 4 when 'camera' then 2 else 0 end where token_hash=sid;
   msg:='Reset only your isolated session.';
 end if;
 select jsonb_build_object('status',status_code,'newSession',new_session,
 'items',(select jsonb_agg(jsonb_build_object('id',i.id,'name',i.name,'available',i.available) order by case i.id when 'mic' then 1 when 'camera' then 2 else 3 end) from portfolio_lab.items i where i.token_hash=sid),
 'request',(select jsonb_build_object('id',q.id,'itemId',q.item_id,'item',i.name,'quantity',q.quantity,'status',q.status) from portfolio_lab.requests q join portfolio_lab.items i on i.token_hash=q.token_hash and i.id=q.item_id where q.token_hash=sid),
 'trace',jsonb_build_object('steps',jsonb_build_array('interface','validate','store','respond'),'message',msg)) into data;
 return data;
end $$;
revoke all on function portfolio_lab.perform(text,text,text,text,text,integer,uuid) from public;
grant usage on schema portfolio_lab to portfolio_lab_runtime;
grant execute on function portfolio_lab.perform(text,text,text,text,text,integer,uuid) to portfolio_lab_runtime;
commit;
