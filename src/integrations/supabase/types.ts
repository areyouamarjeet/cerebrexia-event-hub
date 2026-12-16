export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_login_attempts: {
        Row: {
          attempts: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          key: string
          window_start?: string
        }
        Update: {
          attempts?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      ambassador_applications: {
        Row: {
          admin_note: string | null
          city: string
          college: string
          course_year: string
          created_at: string
          desired_code: string
          email: string
          full_name: string
          id: string
          id_proof_path: string
          instagram_followers: number
          instagram_handle: string
          phone: string
          pitch: string
          reviewed_at: string | null
          status: string
          user_id: string
          youtube_channel: string | null
          youtube_subscribers: number | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          city: string
          college: string
          course_year: string
          created_at?: string
          desired_code: string
          email: string
          full_name: string
          id?: string
          id_proof_path: string
          instagram_followers: number
          instagram_handle: string
          phone: string
          pitch: string
          reviewed_at?: string | null
          status?: string
          user_id: string
          youtube_channel?: string | null
          youtube_subscribers?: number | null
        }
        Update: {
          admin_note?: string | null
          city?: string
          college?: string
          course_year?: string
          created_at?: string
          desired_code?: string
          email?: string
          full_name?: string
          id?: string
          id_proof_path?: string
          instagram_followers?: number
          instagram_handle?: string
          phone?: string
          pitch?: string
          reviewed_at?: string | null
          status?: string
          user_id?: string
          youtube_channel?: string | null
          youtube_subscribers?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ambassador_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ambassador_code_uses: {
        Row: {
          ambassador_id: string
          buyer_id: string
          code: string
          created_at: string
          discount_paise: number
          id: string
          item_type: string
          order_ref: string
          paid_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          ambassador_id: string
          buyer_id: string
          code: string
          created_at?: string
          discount_paise?: number
          id?: string
          item_type: string
          order_ref: string
          paid_at?: string | null
          status?: string
        }
        Update: {
          ambassador_id?: string
          buyer_id?: string
          code?: string
          created_at?: string
          discount_paise?: number
          id?: string
          item_type?: string
          order_ref?: string
          paid_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ambassador_code_uses_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambassador_code_uses_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambassador_code_uses_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "registration_promo_codes"
            referencedColumns: ["code"]
          },
        ]
      }
      ambassadors: {
        Row: {
          approved_at: string
          code: string
          fulfilled_levels: string[]
          top3: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string
          code: string
          fulfilled_levels?: string[]
          top3?: boolean
          user_id: string
        }
        Update: {
          approved_at?: string
          code?: string
          fulfilled_levels?: string[]
          top3?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ambassadors_code_fkey"
            columns: ["code"]
            isOneToOne: true
            referencedRelation: "registration_promo_codes"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ambassadors_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      basic_registration_orders: {
        Row: {
          buyer_id: string
          created_at: string
          currency: string
          free_quantity: number
          group_discount_paise: number
          id: string
          paid_at: string | null
          paid_quantity: number
          promo_code: string | null
          promo_discount_paise: number
          promo_percent_off: number
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          status: string
          subtotal_paise: number
          total_paise: number
          unit_amount_paise: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          currency?: string
          free_quantity: number
          group_discount_paise: number
          id?: string
          paid_at?: string | null
          paid_quantity: number
          promo_code?: string | null
          promo_discount_paise?: number
          promo_percent_off?: number
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          status?: string
          subtotal_paise: number
          total_paise: number
          unit_amount_paise: number
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          currency?: string
          free_quantity?: number
          group_discount_paise?: number
          id?: string
          paid_at?: string | null
          paid_quantity?: number
          promo_code?: string | null
          promo_discount_paise?: number
          promo_percent_off?: number
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          status?: string
          subtotal_paise?: number
          total_paise?: number
          unit_amount_paise?: number
          updated_at?: string
        }
        Relationships: []
      }
      basic_registration_passes: {
        Row: {
          br_code: string
          buyer_id: string
          created_at: string
          id: string
          order_id: string
          position: number
          status: string
        }
        ComputedFields: never
        Insert: {
          br_code: string
          buyer_id: string
          created_at?: string
          id?: string
          order_id: string
          position: number
          status?: string
        }
        Update: {
          br_code?: string
          buyer_id?: string
          created_at?: string
          id?: string
          order_id?: string
          position?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "basic_registration_passes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "basic_registration_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      br_gate_checkins: {
        Row: {
          night: string
          pass_id: string
          scanned_at: string
        }
        ComputedFields: never
        Insert: {
          night: string
          pass_id: string
          scanned_at?: string
        }
        Update: {
          night?: string
          pass_id?: string
          scanned_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "br_gate_checkins_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "basic_registration_passes"
            referencedColumns: ["id"]
          },
        ]
      }
      festival_bookings: {
        Row: {
          answers: NonNullable<Json>
          buyer_id: string
          created_at: string
          currency: string
          id: string
          item_slug: string
          item_title: string
          kind: string
          paid_at: string | null
          promo_code: string | null
          promo_discount_paise: number
          razorpay_order_id: string | null
          status: string
          total_paise: number
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          buyer_id: string
          created_at?: string
          currency?: string
          id: string
          item_slug: string
          item_title: string
          kind: string
          paid_at?: string | null
          promo_code?: string | null
          promo_discount_paise?: number
          razorpay_order_id?: string | null
          status?: string
          total_paise: number
        }
        Update: {
          answers?: NonNullable<Json>
          buyer_id?: string
          created_at?: string
          currency?: string
          id?: string
          item_slug?: string
          item_title?: string
          kind?: string
          paid_at?: string | null
          promo_code?: string | null
          promo_discount_paise?: number
          razorpay_order_id?: string | null
          status?: string
          total_paise?: number
        }
        Relationships: [
          {
            foreignKeyName: "festival_bookings_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      festival_configuration: {
        Row: {
          config: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      neuron_cashouts: {
        Row: {
          admin_note: string | null
          created_at: string
          id: string
          method: string
          payout_detail: string
          points: number
          reviewed_at: string | null
          status: string
          user_id: string
          value_inr: number | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string
          id?: string
          method: string
          payout_detail: string
          points: number
          reviewed_at?: string | null
          status?: string
          user_id: string
          value_inr?: number | null
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          id?: string
          method?: string
          payout_detail?: string
          points?: number
          reviewed_at?: string | null
          status?: string
          user_id?: string
          value_inr?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "neuron_cashouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      neuron_double_hours: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          label: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          label?: string
          starts_at: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          label?: string
          starts_at?: string
        }
        Relationships: []
      }
      neuron_drops: {
        Row: {
          active: boolean
          claims: number
          code: string
          created_at: string
          ends_at: string
          id: string
          label: string
          max_claims: number
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          claims?: number
          code?: string
          created_at?: string
          ends_at: string
          id?: string
          label: string
          max_claims: number
          starts_at: string
        }
        Update: {
          active?: boolean
          claims?: number
          code?: string
          created_at?: string
          ends_at?: string
          id?: string
          label?: string
          max_claims?: number
          starts_at?: string
        }
        Relationships: []
      }
      neuron_event_feedback: {
        Row: {
          comment: string
          created_at: string
          event_slug: string
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string
          created_at?: string
          event_slug: string
          rating: number
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string
          event_slug?: string
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "neuron_event_feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      neuron_hunt_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          id: string
          label: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code?: string
          created_at?: string
          id?: string
          label: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          id?: string
          label?: string
        }
        Relationships: []
      }
      neuron_ledger: {
        Row: {
          created_at: string
          created_by: string
          id: string
          note: string | null
          points: number
          reason: string
          source_ref: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          note?: string | null
          points: number
          reason: string
          source_ref: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          note?: string | null
          points?: number
          reason?: string
          source_ref?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "neuron_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      neuron_prediction_picks: {
        Row: {
          created_at: string
          pick: string
          prediction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pick: string
          prediction_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          pick?: string
          prediction_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "neuron_prediction_picks_prediction_id_fkey"
            columns: ["prediction_id"]
            isOneToOne: false
            referencedRelation: "neuron_predictions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "neuron_prediction_picks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      neuron_predictions: {
        Row: {
          created_at: string
          id: string
          locks_at: string
          options: string[]
          status: string
          title: string
          winner: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          locks_at: string
          options: string[]
          status?: string
          title: string
          winner?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          locks_at?: string
          options?: string[]
          status?: string
          title?: string
          winner?: string | null
        }
        Relationships: []
      }
      neuron_redemptions: {
        Row: {
          code: string
          cost: number
          created_at: string
          id: string
          reward_id: string
          reward_name: string
          status: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          cost: number
          created_at?: string
          id?: string
          reward_id: string
          reward_name: string
          status?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code?: string
          cost?: number
          created_at?: string
          id?: string
          reward_id?: string
          reward_name?: string
          status?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "neuron_redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "neuron_rewards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "neuron_redemptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      neuron_rewards: {
        Row: {
          active: boolean
          category: string
          cost: number
          created_at: string
          description: string
          id: string
          image_url: string | null
          name: string
          sort_order: number
          stock: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          cost: number
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          name: string
          sort_order?: number
          stock?: number
        }
        Update: {
          active?: boolean
          category?: string
          cost?: number
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          name?: string
          sort_order?: number
          stock?: number
        }
        Relationships: []
      }
      neuron_settings: {
        Row: {
          ambassador_discount_cap_inr: number
          ambassador_discount_percent: number
          cards_enabled: boolean
          cashout_min_neurons: number
          creator_budget_inr: number
          double_hours_enabled: boolean
          drops_enabled: boolean
          fest_end_date: string | null
          fest_start_date: string | null
          hunt_enabled: boolean
          id: string
          life_saver_enabled: boolean
          neuron_value_inr: number
          predict_enabled: boolean
          squads_enabled: boolean
          streak_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ambassador_discount_cap_inr?: number
          ambassador_discount_percent?: number
          cards_enabled?: boolean
          cashout_min_neurons?: number
          creator_budget_inr?: number
          double_hours_enabled?: boolean
          drops_enabled?: boolean
          fest_end_date?: string | null
          fest_start_date?: string | null
          hunt_enabled?: boolean
          id?: string
          life_saver_enabled?: boolean
          neuron_value_inr?: number
          predict_enabled?: boolean
          squads_enabled?: boolean
          streak_enabled?: boolean
          updated_at?: string
        }
        Update: {
          ambassador_discount_cap_inr?: number
          ambassador_discount_percent?: number
          cards_enabled?: boolean
          cashout_min_neurons?: number
          creator_budget_inr?: number
          double_hours_enabled?: boolean
          drops_enabled?: boolean
          fest_end_date?: string | null
          fest_start_date?: string | null
          hunt_enabled?: boolean
          id?: string
          life_saver_enabled?: boolean
          neuron_value_inr?: number
          predict_enabled?: boolean
          squads_enabled?: boolean
          streak_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      neuron_squad_members: {
        Row: {
          joined_at: string
          squad_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          squad_id: string
          user_id: string
        }
        Update: {
          joined_at?: string
          squad_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "neuron_squad_members_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "neuron_squads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "neuron_squad_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      neuron_squads: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string
          id: string
          invite_code: string
          name: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by: string
          id?: string
          invite_code?: string
          name: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          invite_code?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "neuron_squads_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      neuron_submissions: {
        Row: {
          content_type: string
          created_at: string
          featured: boolean
          id: string
          kind: string
          referral_link: string | null
          reviewed_at: string | null
          status: string
          url: string
          user_id: string
          view_bracket: number
        }
        ComputedFields: never
        Insert: {
          content_type: string
          created_at?: string
          featured?: boolean
          id?: string
          kind: string
          referral_link?: string | null
          reviewed_at?: string | null
          status?: string
          url: string
          user_id: string
          view_bracket?: number
        }
        Update: {
          content_type?: string
          created_at?: string
          featured?: boolean
          id?: string
          kind?: string
          referral_link?: string | null
          reviewed_at?: string | null
          status?: string
          url?: string
          user_id?: string
          view_bracket?: number
        }
        Relationships: [
          {
            foreignKeyName: "neuron_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          college: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          location: string | null
          mobile: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          college?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          location?: string | null
          mobile?: string | null
          updated_at?: string
        }
        Update: {
          college?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          location?: string | null
          mobile?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      registration_credentials: {
        Row: {
          br_code: string | null
          br_requested_at: string | null
          created_at: string
          creator_of_year: boolean
          paid_at: string | null
          payment_status: string
          razorpay_payment_id: string | null
          referral_code: string
          referred_by: string | null
          user_code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          br_code?: string | null
          br_requested_at?: string | null
          created_at?: string
          creator_of_year?: boolean
          paid_at?: string | null
          payment_status?: string
          razorpay_payment_id?: string | null
          referral_code?: string
          referred_by?: string | null
          user_code?: string
          user_id: string
        }
        Update: {
          br_code?: string | null
          br_requested_at?: string | null
          created_at?: string
          creator_of_year?: boolean
          paid_at?: string | null
          payment_status?: string
          razorpay_payment_id?: string | null
          referral_code?: string
          referred_by?: string | null
          user_code?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registration_credentials_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registration_credentials_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      registration_promo_codes: {
        Row: {
          active: boolean
          ambassador_id: string | null
          amount_off: number
          code: string
          created_at: string
          custom_discount: boolean
          discount_type: string
          max_off: number | null
          percent_off: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          ambassador_id?: string | null
          amount_off?: number
          code: string
          created_at?: string
          custom_discount?: boolean
          discount_type?: string
          max_off?: number | null
          percent_off: number
        }
        Update: {
          active?: boolean
          ambassador_id?: string | null
          amount_off?: number
          code?: string
          created_at?: string
          custom_discount?: boolean
          discount_type?: string
          max_off?: number | null
          percent_off?: number
        }
        Relationships: [
          {
            foreignKeyName: "registration_promo_codes_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sponsors: {
        Row: {
          active: boolean
          created_at: string
          id: string
          image_url: string
          name: string
          sort_order: number
          tier: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          image_url: string
          name: string
          sort_order?: number
          tier?: string
          website_url?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          image_url?: string
          name?: string
          sort_order?: number
          tier?: string
          website_url?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      neuron_balances: {
        Row: {
          balance: number | null
          creator_points: number | null
          earned: number | null
          tier: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "neuron_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      approve_ambassador: {
        Args: { p_app: string; p_code: string; p_note: string }
        Returns: string
      }
      attach_basic_registration_razorpay_order: {
        Args: { p_order_id: string; p_razorpay_order_id: string }
        Returns: {
          buyer_id: string
          created_at: string
          currency: string
          free_quantity: number
          group_discount_paise: number
          id: string
          paid_at: string | null
          paid_quantity: number
          promo_code: string | null
          promo_discount_paise: number
          promo_percent_off: number
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          status: string
          subtotal_paise: number
          total_paise: number
          unit_amount_paise: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "basic_registration_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      award_life_saver: { Args: { p_user: string }; Returns: string }
      award_neurons: {
        Args: {
          p_created_by?: string
          p_note?: string
          p_points: number
          p_reason: string
          p_source_ref: string
          p_user: string
        }
        Returns: boolean
      }
      claim_neuron_referral: {
        Args: { p_code: string; p_user: string }
        Returns: string
      }
      claim_neuron_scan: {
        Args: { p_code: string; p_user: string }
        Returns: Json
      }
      consume_admin_attempt: { Args: { p_key: string }; Returns: boolean }
      create_basic_registration_order: {
        Args: {
          p_order_id: string
          p_paid_quantity: number
          p_promo_code?: string
        }
        Returns: {
          buyer_id: string
          created_at: string
          currency: string
          free_quantity: number
          group_discount_paise: number
          id: string
          paid_at: string | null
          paid_quantity: number
          promo_code: string | null
          promo_discount_paise: number
          promo_percent_off: number
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          status: string
          subtotal_paise: number
          total_paise: number
          unit_amount_paise: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "basic_registration_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_neuron_squad: {
        Args: { p_name: string; p_user: string }
        Returns: string
      }
      gen_referral_code: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      issue_registration_br_codes: {
        Args: { p_count: number }
        Returns: string[]
      }
      join_neuron_squad: {
        Args: { p_code: string; p_user: string }
        Returns: string
      }
      mark_basic_registration_order_paid: {
        Args: { p_order_id: string; p_payment_id?: string }
        Returns: boolean
      }
      neuron_college_leaderboard: {
        Args: Record<PropertyKey, never>
        Returns: {
          college: string
          members: number
          place: number
          points: number
        }[]
      }
      neuron_creator_budget: { Args: Record<PropertyKey, never>; Returns: Json }
      neuron_creator_tier: {
        Args: { p_approved: number; p_of_year: boolean; p_points: number }
        Returns: string
      }
      neuron_creators_wall: {
        Args: Record<PropertyKey, never>
        Returns: {
          college: string
          content_type: string
          created_at: string
          creator_tier: string
          featured: boolean
          id: string
          name: string
          url: string
        }[]
      }
      neuron_daily_checkin: { Args: { p_user: string }; Returns: Json }
      neuron_feature_on: { Args: { p: string }; Returns: boolean }
      neuron_fraud_watch: {
        Args: { p_threshold?: number }
        Returns: {
          entries: number
          latest: string
          name: string
          points: number
          user_code: string
          user_id: string
        }[]
      }
      neuron_leaderboard: {
        Args: { p_track?: string }
        Returns: {
          college: string
          name: string
          place: number
          points: number
          tier: string
        }[]
      }
      neuron_tier: { Args: { p_total: number }; Returns: string }
      pick_neuron_prediction: {
        Args: { p_id: string; p_pick: string; p_user: string }
        Returns: string
      }
      record_ambassador_code_use: {
        Args: {
          p_buyer: string
          p_code: string
          p_discount_paise: number
          p_item_type: string
          p_order_ref: string
        }
        Returns: string
      }
      redeem_neuron_reward: {
        Args: { p_reward: string; p_user: string }
        Returns: Json
      }
      rename_ambassador_code: {
        Args: { p_code: string; p_user: string }
        Returns: string
      }
      request_basic_registration: {
        Args: Record<PropertyKey, never>
        Returns: {
          br_code: string | null
          br_requested_at: string | null
          created_at: string
          creator_of_year: boolean
          paid_at: string | null
          payment_status: string
          razorpay_payment_id: string | null
          referral_code: string
          referred_by: string | null
          user_code: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "registration_credentials"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      request_neuron_cashout: {
        Args: {
          p_detail: string
          p_method: string
          p_points: number
          p_user: string
        }
        Returns: string
      }
      resolve_ambassador_code: {
        Args: {
          p_buyer: string
          p_code: string
          p_item_type: string
          p_order_ref?: string
        }
        Returns: Json
      }
      review_neuron_cashout: {
        Args: { p_approve: boolean; p_id: string; p_note: string }
        Returns: string
      }
      review_neuron_submission: {
        Args: {
          p_admin: string
          p_approve: boolean
          p_featured: boolean
          p_id: string
        }
        Returns: string
      }
      set_neuron_view_bonus: {
        Args: { p_admin: string; p_bracket: number; p_id: string }
        Returns: string
      }
      settle_neuron_prediction: {
        Args: { p_id: string; p_winner: string }
        Returns: number
      }
      settle_neuron_squad: { Args: { p_squad: string }; Returns: boolean }
      use_neuron_redemption: { Args: { p_code: string }; Returns: Json }
    }
    Enums: {
      app_role: "ambassador"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["ambassador"],
    },
  },
} as const
