export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      admin_users: {
        Row: {
          active: boolean;
          created_at: string;
          email: string;
          id: string;
          role: Database["public"]["Enums"]["admin_role"];
          updated_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          email: string;
          id?: string;
          role?: Database["public"]["Enums"]["admin_role"];
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          email?: string;
          id?: string;
          role?: Database["public"]["Enums"]["admin_role"];
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_email: string | null;
          actor_user_id: string | null;
          created_at: string;
          entity_id: string | null;
          entity_type: string;
          id: string;
          ip_address: string | null;
          metadata: Json;
          new_data: Json | null;
          old_data: Json | null;
          request_id: string | null;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_email?: string | null;
          actor_user_id?: string | null;
          created_at?: string;
          entity_id?: string | null;
          entity_type: string;
          id?: string;
          ip_address?: string | null;
          metadata?: Json;
          new_data?: Json | null;
          old_data?: Json | null;
          request_id?: string | null;
          user_agent?: string | null;
        };
        Update: {
          action?: string;
          actor_email?: string | null;
          actor_user_id?: string | null;
          created_at?: string;
          entity_id?: string | null;
          entity_type?: string;
          id?: string;
          ip_address?: string | null;
          metadata?: Json;
          new_data?: Json | null;
          old_data?: Json | null;
          request_id?: string | null;
          user_agent?: string | null;
        };
        Relationships: [];
      };
      article_categories: {
        Row: {
          created_at: string;
          id: string;
          slug: string;
          sort_order: number;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          slug: string;
          sort_order?: number;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          id?: string;
          slug?: string;
          sort_order?: number;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      article_related: {
        Row: {
          article_id: string;
          related_article_id: string;
        };
        ComputedFields: never;
        Insert: {
          article_id: string;
          related_article_id: string;
        };
        Update: {
          article_id?: string;
          related_article_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "article_related_article_id_fkey";
            columns: ["article_id"];
            isOneToOne: false;
            referencedRelation: "articles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "article_related_related_article_id_fkey";
            columns: ["related_article_id"];
            isOneToOne: false;
            referencedRelation: "articles";
            referencedColumns: ["id"];
          },
        ];
      };
      article_sectors: {
        Row: {
          article_id: string;
          sector_id: string;
        };
        ComputedFields: never;
        Insert: {
          article_id: string;
          sector_id: string;
        };
        Update: {
          article_id?: string;
          sector_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "article_sectors_article_id_fkey";
            columns: ["article_id"];
            isOneToOne: false;
            referencedRelation: "articles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "article_sectors_sector_id_fkey";
            columns: ["sector_id"];
            isOneToOne: false;
            referencedRelation: "sectors";
            referencedColumns: ["id"];
          },
        ];
      };
      article_services: {
        Row: {
          article_id: string;
          service_id: string;
        };
        ComputedFields: never;
        Insert: {
          article_id: string;
          service_id: string;
        };
        Update: {
          article_id?: string;
          service_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "article_services_article_id_fkey";
            columns: ["article_id"];
            isOneToOne: false;
            referencedRelation: "articles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "article_services_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      articles: {
        Row: {
          body_ar: string;
          body_en: string;
          category_id: string | null;
          cover_media_id: string | null;
          created_at: string;
          excerpt_ar: string;
          excerpt_en: string;
          featured: boolean;
          id: string;
          news_date: string | null;
          primary_keyword_ar: string;
          primary_keyword_en: string;
          published_at: string | null;
          search_intent_ar: string;
          search_intent_en: string;
          seo_description_ar: string;
          seo_description_en: string;
          seo_title_ar: string;
          seo_title_en: string;
          slug_ar: string;
          slug_en: string;
          sort_order: number;
          source_name: string | null;
          source_url: string | null;
          status: Database["public"]["Enums"]["publish_status"];
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          body_ar?: string;
          body_en?: string;
          category_id?: string | null;
          cover_media_id?: string | null;
          created_at?: string;
          excerpt_ar?: string;
          excerpt_en?: string;
          featured?: boolean;
          id?: string;
          news_date?: string | null;
          primary_keyword_ar?: string;
          primary_keyword_en?: string;
          published_at?: string | null;
          search_intent_ar?: string;
          search_intent_en?: string;
          seo_description_ar?: string;
          seo_description_en?: string;
          seo_title_ar?: string;
          seo_title_en?: string;
          slug_ar: string;
          slug_en: string;
          sort_order?: number;
          source_name?: string | null;
          source_url?: string | null;
          status?: Database["public"]["Enums"]["publish_status"];
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          body_ar?: string;
          body_en?: string;
          category_id?: string | null;
          cover_media_id?: string | null;
          created_at?: string;
          excerpt_ar?: string;
          excerpt_en?: string;
          featured?: boolean;
          id?: string;
          news_date?: string | null;
          primary_keyword_ar?: string;
          primary_keyword_en?: string;
          published_at?: string | null;
          search_intent_ar?: string;
          search_intent_en?: string;
          seo_description_ar?: string;
          seo_description_en?: string;
          seo_title_ar?: string;
          seo_title_en?: string;
          slug_ar?: string;
          slug_en?: string;
          sort_order?: number;
          source_name?: string | null;
          source_url?: string | null;
          status?: Database["public"]["Enums"]["publish_status"];
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "articles_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "article_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articles_cover_media_id_fkey";
            columns: ["cover_media_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      budget_options: {
        Row: {
          created_at: string;
          currency: string | null;
          id: string;
          label_ar: string | null;
          label_en: string | null;
          market: string | null;
          max_amount: number | null;
          min_amount: number | null;
          sort_order: number;
          step: string;
          updated_at: string;
          value: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          currency?: string | null;
          id?: string;
          label_ar?: string | null;
          label_en?: string | null;
          market?: string | null;
          max_amount?: number | null;
          min_amount?: number | null;
          sort_order?: number;
          step: string;
          updated_at?: string;
          value: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          currency?: string | null;
          id?: string;
          label_ar?: string | null;
          label_en?: string | null;
          market?: string | null;
          max_amount?: number | null;
          min_amount?: number | null;
          sort_order?: number;
          step?: string;
          updated_at?: string;
          value?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      budget_rules: {
        Row: {
          budget_value: string | null;
          created_at: string;
          id: string;
          market: string | null;
          plan_slug: string | null;
          scope: string | null;
          service: string | null;
          sort_order: number;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          budget_value?: string | null;
          created_at?: string;
          id?: string;
          market?: string | null;
          plan_slug?: string | null;
          scope?: string | null;
          service?: string | null;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          budget_value?: string | null;
          created_at?: string;
          id?: string;
          market?: string | null;
          plan_slug?: string | null;
          scope?: string | null;
          service?: string | null;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "budget_rules_plan_slug_fkey";
            columns: ["plan_slug"];
            isOneToOne: false;
            referencedRelation: "pricing_plans";
            referencedColumns: ["slug"];
          },
        ];
      };
      capabilities: {
        Row: {
          created_at: string;
          description_ar: string;
          description_en: string;
          discipline: string;
          id: string;
          sort_order: number;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_ar: string;
          description_en: string;
          discipline: string;
          id?: string;
          sort_order?: number;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          description_ar?: string;
          description_en?: string;
          discipline?: string;
          id?: string;
          sort_order?: number;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      cases: {
        Row: {
          category_ar: string;
          category_en: string;
          created_at: string;
          description_ar: string;
          description_en: string;
          id: string;
          media_id: string | null;
          metric_ar: string;
          metric_en: string;
          slug: string;
          sort_order: number;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          category_ar: string;
          category_en: string;
          created_at?: string;
          description_ar: string;
          description_en: string;
          id?: string;
          media_id?: string | null;
          metric_ar: string;
          metric_en: string;
          slug: string;
          sort_order?: number;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          category_ar?: string;
          category_en?: string;
          created_at?: string;
          description_ar?: string;
          description_en?: string;
          id?: string;
          media_id?: string | null;
          metric_ar?: string;
          metric_en?: string;
          slug?: string;
          sort_order?: number;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "cases_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      channels: {
        Row: {
          created_at: string;
          description_ar: string;
          description_en: string;
          id: string;
          kind_ar: string;
          kind_en: string;
          sort_order: number;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_ar: string;
          description_en: string;
          id?: string;
          kind_ar: string;
          kind_en: string;
          sort_order?: number;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          description_ar?: string;
          description_en?: string;
          id?: string;
          kind_ar?: string;
          kind_en?: string;
          sort_order?: number;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      contact_rate_limits: {
        Row: {
          attempts: number;
          key_hash: string;
          updated_at: string;
          window_started_at: string;
        };
        ComputedFields: never;
        Insert: {
          attempts?: number;
          key_hash: string;
          updated_at?: string;
          window_started_at?: string;
        };
        Update: {
          attempts?: number;
          key_hash?: string;
          updated_at?: string;
          window_started_at?: string;
        };
        Relationships: [];
      };
      contact_submissions: {
        Row: {
          brand: string;
          budget_range: string;
          budget_selections: Json | null;
          created_at: string;
          email: string | null;
          id: string;
          market: string;
          message: string;
          name: string;
          phone: string | null;
          recommended_plan: string | null;
          service_needed: string;
          status: string;
          updated_at: string;
          utm_source: string | null;
        };
        ComputedFields: never;
        Insert: {
          brand: string;
          budget_range: string;
          budget_selections?: Json | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          market: string;
          message: string;
          name: string;
          phone?: string | null;
          recommended_plan?: string | null;
          service_needed: string;
          status?: string;
          updated_at?: string;
          utm_source?: string | null;
        };
        Update: {
          brand?: string;
          budget_range?: string;
          budget_selections?: Json | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          market?: string;
          message?: string;
          name?: string;
          phone?: string | null;
          recommended_plan?: string | null;
          service_needed?: string;
          status?: string;
          updated_at?: string;
          utm_source?: string | null;
        };
        Relationships: [];
      };
      documents: {
        Row: {
          created_at: string;
          description_ar: string;
          description_en: string;
          file_size: string | null;
          id: string;
          language: string;
          page_count: number;
          sort_order: number;
          storage_path: string;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_ar?: string;
          description_en?: string;
          file_size?: string | null;
          id?: string;
          language: string;
          page_count: number;
          sort_order?: number;
          storage_path: string;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          description_ar?: string;
          description_en?: string;
          file_size?: string | null;
          id?: string;
          language?: string;
          page_count?: number;
          sort_order?: number;
          storage_path?: string;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      faqs: {
        Row: {
          answer_ar: string;
          answer_en: string;
          created_at: string;
          id: string;
          page_key: string | null;
          question_ar: string;
          question_en: string;
          sector_id: string | null;
          service_id: string | null;
          sort_order: number;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          answer_ar: string;
          answer_en: string;
          created_at?: string;
          id?: string;
          page_key?: string | null;
          question_ar: string;
          question_en: string;
          sector_id?: string | null;
          service_id?: string | null;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          answer_ar?: string;
          answer_en?: string;
          created_at?: string;
          id?: string;
          page_key?: string | null;
          question_ar?: string;
          question_en?: string;
          sector_id?: string | null;
          service_id?: string | null;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "faqs_sector_id_fkey";
            columns: ["sector_id"];
            isOneToOne: false;
            referencedRelation: "sectors";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "faqs_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      media: {
        Row: {
          alt_ar: string;
          alt_en: string;
          created_at: string;
          focal_x: number;
          focal_y: number;
          height: number;
          id: string;
          optimized_paths: NonNullable<Json>;
          section: string;
          sector_id: string | null;
          sort_order: number;
          storage_path: string;
          updated_at: string;
          visible: boolean;
          width: number;
        };
        ComputedFields: never;
        Insert: {
          alt_ar?: string;
          alt_en?: string;
          created_at?: string;
          focal_x?: number;
          focal_y?: number;
          height: number;
          id?: string;
          optimized_paths?: NonNullable<Json>;
          section: string;
          sector_id?: string | null;
          sort_order?: number;
          storage_path: string;
          updated_at?: string;
          visible?: boolean;
          width: number;
        };
        Update: {
          alt_ar?: string;
          alt_en?: string;
          created_at?: string;
          focal_x?: number;
          focal_y?: number;
          height?: number;
          id?: string;
          optimized_paths?: NonNullable<Json>;
          section?: string;
          sector_id?: string | null;
          sort_order?: number;
          storage_path?: string;
          updated_at?: string;
          visible?: boolean;
          width?: number;
        };
        Relationships: [
          {
            foreignKeyName: "media_sector_id_fkey";
            columns: ["sector_id"];
            isOneToOne: false;
            referencedRelation: "sectors";
            referencedColumns: ["id"];
          },
        ];
      };
      pillars: {
        Row: {
          created_at: string;
          description_ar: string;
          description_en: string;
          id: string;
          sort_order: number;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_ar: string;
          description_en: string;
          id?: string;
          sort_order?: number;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          description_ar?: string;
          description_en?: string;
          id?: string;
          sort_order?: number;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      portfolio_items: {
        Row: {
          category: string;
          created_at: string;
          description_ar: string;
          description_en: string;
          id: string;
          media_id: string | null;
          sort_order: number;
          tags_ar: string;
          tags_en: string;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          created_at?: string;
          description_ar: string;
          description_en: string;
          id?: string;
          media_id?: string | null;
          sort_order?: number;
          tags_ar?: string;
          tags_en?: string;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          category?: string;
          created_at?: string;
          description_ar?: string;
          description_en?: string;
          id?: string;
          media_id?: string | null;
          sort_order?: number;
          tags_ar?: string;
          tags_en?: string;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "portfolio_items_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      pricing_faqs: {
        Row: {
          answer_ar: string | null;
          answer_en: string | null;
          created_at: string;
          id: string;
          question_ar: string | null;
          question_en: string | null;
          sort_order: number;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          answer_ar?: string | null;
          answer_en?: string | null;
          created_at?: string;
          id?: string;
          question_ar?: string | null;
          question_en?: string | null;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          answer_ar?: string | null;
          answer_en?: string | null;
          created_at?: string;
          id?: string;
          question_ar?: string | null;
          question_en?: string | null;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      pricing_plans: {
        Row: {
          billing_period: string | null;
          created_at: string;
          currency_by_market: NonNullable<Json>;
          features_ar: string[];
          features_en: string[];
          id: string;
          most_chosen: boolean;
          name_ar: string;
          name_en: string;
          price_from: number | null;
          promise_ar: string | null;
          promise_en: string | null;
          slug: string;
          sort_order: number;
          updated_at: string;
          visible: boolean;
          who_ar: string | null;
          who_en: string | null;
        };
        ComputedFields: never;
        Insert: {
          billing_period?: string | null;
          created_at?: string;
          currency_by_market?: NonNullable<Json>;
          features_ar?: string[];
          features_en?: string[];
          id?: string;
          most_chosen?: boolean;
          name_ar: string;
          name_en: string;
          price_from?: number | null;
          promise_ar?: string | null;
          promise_en?: string | null;
          slug: string;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
          who_ar?: string | null;
          who_en?: string | null;
        };
        Update: {
          billing_period?: string | null;
          created_at?: string;
          currency_by_market?: NonNullable<Json>;
          features_ar?: string[];
          features_en?: string[];
          id?: string;
          most_chosen?: boolean;
          name_ar?: string;
          name_en?: string;
          price_from?: number | null;
          promise_ar?: string | null;
          promise_en?: string | null;
          slug?: string;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
          who_ar?: string | null;
          who_en?: string | null;
        };
        Relationships: [];
      };
      process_steps: {
        Row: {
          created_at: string;
          description_ar: string;
          description_en: string;
          id: string;
          sort_order: number;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description_ar: string;
          description_en: string;
          id?: string;
          sort_order?: number;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          description_ar?: string;
          description_en?: string;
          id?: string;
          sort_order?: number;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      redirects: {
        Row: {
          created_at: string;
          id: string;
          new_path: string;
          old_path: string;
          sort_order: number;
          status_code: number;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          new_path: string;
          old_path: string;
          sort_order?: number;
          status_code?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          id?: string;
          new_path?: string;
          old_path?: string;
          sort_order?: number;
          status_code?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      sections: {
        Row: {
          body_ar: string;
          body_en: string;
          created_at: string;
          eyebrow_ar: string;
          eyebrow_en: string;
          headline_ar: string;
          headline_en: string;
          id: string;
          key: string;
          media_id: string | null;
          sort_order: number;
          sub_ar: string;
          sub_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          body_ar?: string;
          body_en?: string;
          created_at?: string;
          eyebrow_ar?: string;
          eyebrow_en?: string;
          headline_ar?: string;
          headline_en?: string;
          id?: string;
          key: string;
          media_id?: string | null;
          sort_order?: number;
          sub_ar?: string;
          sub_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          body_ar?: string;
          body_en?: string;
          created_at?: string;
          eyebrow_ar?: string;
          eyebrow_en?: string;
          headline_ar?: string;
          headline_en?: string;
          id?: string;
          key?: string;
          media_id?: string | null;
          sort_order?: number;
          sub_ar?: string;
          sub_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "sections_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      sectors: {
        Row: {
          created_at: string;
          id: string;
          intro_ar: string;
          intro_en: string;
          name_ar: string;
          name_en: string;
          seo_description_ar: string;
          seo_description_en: string;
          seo_title_ar: string;
          seo_title_en: string;
          slug: string;
          sort_order: number;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          intro_ar?: string;
          intro_en?: string;
          name_ar: string;
          name_en: string;
          seo_description_ar?: string;
          seo_description_en?: string;
          seo_title_ar?: string;
          seo_title_en?: string;
          slug: string;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          id?: string;
          intro_ar?: string;
          intro_en?: string;
          name_ar?: string;
          name_en?: string;
          seo_description_ar?: string;
          seo_description_en?: string;
          seo_title_ar?: string;
          seo_title_en?: string;
          slug?: string;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      services: {
        Row: {
          body_ar: string;
          body_en: string;
          created_at: string;
          discipline: string;
          id: string;
          intro_ar: string;
          intro_en: string;
          seo_description_ar: string;
          seo_description_en: string;
          seo_title_ar: string;
          seo_title_en: string;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["publish_status"];
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          body_ar?: string;
          body_en?: string;
          created_at?: string;
          discipline: string;
          id?: string;
          intro_ar?: string;
          intro_en?: string;
          seo_description_ar?: string;
          seo_description_en?: string;
          seo_title_ar?: string;
          seo_title_en?: string;
          slug: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["publish_status"];
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          body_ar?: string;
          body_en?: string;
          created_at?: string;
          discipline?: string;
          id?: string;
          intro_ar?: string;
          intro_en?: string;
          seo_description_ar?: string;
          seo_description_en?: string;
          seo_title_ar?: string;
          seo_title_en?: string;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["publish_status"];
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          created_at: string;
          key: string;
          updated_at: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          key: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Update: {
          created_at?: string;
          key?: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      stats: {
        Row: {
          created_at: string;
          id: string;
          label_ar: string;
          label_en: string;
          note_ar: string;
          note_en: string;
          prefix: string;
          sort_order: number;
          suffix: string;
          updated_at: string;
          value: number;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          label_ar: string;
          label_en: string;
          note_ar?: string;
          note_en?: string;
          prefix?: string;
          sort_order?: number;
          suffix?: string;
          updated_at?: string;
          value: number;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          id?: string;
          label_ar?: string;
          label_en?: string;
          note_ar?: string;
          note_en?: string;
          prefix?: string;
          sort_order?: number;
          suffix?: string;
          updated_at?: string;
          value?: number;
          visible?: boolean;
        };
        Relationships: [];
      };
      tool_groups: {
        Row: {
          created_at: string;
          id: string;
          sort_order: number;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          sort_order?: number;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          id?: string;
          sort_order?: number;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      tools: {
        Row: {
          created_at: string;
          group_id: string;
          id: string;
          sort_order: number;
          title_ar: string;
          title_en: string;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          group_id: string;
          id?: string;
          sort_order?: number;
          title_ar: string;
          title_en: string;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          group_id?: string;
          id?: string;
          sort_order?: number;
          title_ar?: string;
          title_en?: string;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "tools_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "tool_groups";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      consume_contact_rate_limit: {
        Args: { p_key: string; p_limit?: number };
        Returns: boolean;
      };
    };
    Enums: {
      admin_role: "admin" | "editor";
      publish_status: "draft" | "review" | "published";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      admin_role: ["admin", "editor"],
      publish_status: ["draft", "review", "published"],
    },
  },
} as const;
