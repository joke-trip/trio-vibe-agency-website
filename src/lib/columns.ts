// Explicit column lists for every public query. select("*") pulled
// article/service bodies, SEO internals and timestamps into list
// payloads (and from there into serialized SSR HTML), which is part of
// what made pages ~487KB and slow enough to 503 under load. Lists here
// name exactly what the templates read; heavy body columns are only in
// the *_FULL variants used by detail pages.
export const COLUMNS = {
  sections: "id,key,created_at,eyebrow_en,eyebrow_ar,headline_en,headline_ar,sub_en,sub_ar,body_en,body_ar,media_id,sort_order,visible,updated_at",
  stats: "id,created_at,updated_at,label_en,label_ar,value,prefix,suffix,note_en,note_ar,sort_order,visible",
  cases: "id,created_at,updated_at,slug,title_en,title_ar,category_en,category_ar,description_en,description_ar,metric_en,metric_ar,media_id,sort_order,visible",
  portfolio_items: "id,created_at,updated_at,title_en,title_ar,category,description_en,description_ar,tags_en,tags_ar,media_id,sort_order,visible",
  capabilities: "id,created_at,updated_at,discipline,title_en,title_ar,description_en,description_ar,sort_order,visible",
  channels: "id,created_at,updated_at,kind_en,kind_ar,title_en,title_ar,description_en,description_ar,sort_order,visible",
  pillars: "id,created_at,updated_at,title_en,title_ar,description_en,description_ar,sort_order,visible",
  process_steps: "id,created_at,updated_at,title_en,title_ar,description_en,description_ar,sort_order,visible",
  tool_groups: "id,created_at,updated_at,title_en,title_ar,sort_order,visible",
  tools: "id,created_at,updated_at,group_id,title_en,title_ar,sort_order,visible",
  documents: "id,created_at,updated_at,title_en,title_ar,description_en,description_ar,language,file_size,page_count,storage_path,sort_order,visible",
  services: "id,created_at,slug,discipline,title_en,title_ar,intro_en,intro_ar,body_en,body_ar,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,status,sort_order,visible,updated_at",
  services_list: "id,created_at,slug,discipline,title_en,title_ar,intro_en,intro_ar,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,status,sort_order,visible,updated_at",
  services_full: "id,slug,discipline,title_en,title_ar,intro_en,intro_ar,body_en,body_ar,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,status,sort_order,visible,created_at,updated_at",
  sectors: "id,created_at,slug,name_en,name_ar,intro_en,intro_ar,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,sort_order,visible,updated_at",
  articles_list: "id,slug_en,slug_ar,title_en,title_ar,excerpt_en,excerpt_ar,category_id,cover_media_id,featured,published_at,news_date,source_name,source_url,primary_keyword_en,primary_keyword_ar,search_intent_en,search_intent_ar,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,created_at,updated_at,sort_order,status,visible",
  articles_full: "id,slug_en,slug_ar,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,category_id,cover_media_id,featured,published_at,news_date,source_name,source_url,primary_keyword_en,primary_keyword_ar,search_intent_en,search_intent_ar,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,created_at,updated_at,sort_order,status,visible",
  article_categories: "id,created_at,slug,title_en,title_ar,sort_order,visible,updated_at",
  faqs: "id,created_at,updated_at,service_id,sector_id,page_key,question_en,question_ar,answer_en,answer_ar,sort_order,visible",
  site_settings: "key,value,created_at,updated_at",
  // brand_* columns land via a pending db/*.sql; callers retry with
  // media_base when the extended list errors (never select("*")).
  media: "id,created_at,updated_at,sector_id,storage_path,optimized_paths,alt_en,alt_ar,width,height,section,sort_order,visible,focal_x,focal_y,brand_slug,brand_name_en,brand_name_ar,brand_logo_crop",
  media_base: "id,created_at,updated_at,sector_id,storage_path,optimized_paths,alt_en,alt_ar,width,height,section,sort_order,visible,focal_x,focal_y",
} as const;

// brand_* columns are not in the generated Database types yet, so the
// extended list is typed as the base list; runtime rows still carry
// the brand fields when the migration has landed.
export const mediaSelect = COLUMNS.media as unknown as typeof COLUMNS.media_base;
