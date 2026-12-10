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
          paid_at: string | null
          payment_status: string
          razorpay_payment_id: string | null
          user_code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          br_code?: string | null
          br_requested_at?: string | null
          created_at?: string
          paid_at?: string | null
          payment_status?: string
          razorpay_payment_id?: string | null
          user_code?: string
          user_id: string
        }
        Update: {
          br_code?: string | null
          br_requested_at?: string | null
          created_at?: string
          paid_at?: string | null
          payment_status?: string
          razorpay_payment_id?: string | null
          user_code?: string
          user_id?: string
        }
        Relationships: [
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
          amount_off: number
          code: string
          created_at: string
          discount_type: string
          percent_off: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_off?: number
          code: string
          created_at?: string
          discount_type?: string
          percent_off: number
        }
        Update: {
          active?: boolean
          amount_off?: number
          code?: string
          created_at?: string
          discount_type?: string
          percent_off?: number
        }
        Relationships: []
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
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
      issue_registration_br_codes: {
        Args: { p_count: number }
        Returns: string[]
      }
      mark_basic_registration_order_paid: {
        Args: { p_order_id: string; p_payment_id?: string }
        Returns: boolean
      }
      request_basic_registration: {
        Args: Record<PropertyKey, never>
        Returns: {
          br_code: string | null
          br_requested_at: string | null
          created_at: string
          paid_at: string | null
          payment_status: string
          razorpay_payment_id: string | null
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
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
