alter table public.enquiries drop constraint valid_kind,
 add constraint valid_kind check(kind in ('tds_request','tds_download','product_enquiry','general_enquiry')),
 add column responsible_team text generated always as (payload->>'team') stored,
 add column pin_code text generated always as (payload->>'pin') stored;
create index enquiries_routing_idx on public.enquiries(responsible_team,status,created_at desc);
