alter table public.bid_drafts
  add column provider text not null default 'openai';

create index bid_drafts_provider_idx on public.bid_drafts (provider);
