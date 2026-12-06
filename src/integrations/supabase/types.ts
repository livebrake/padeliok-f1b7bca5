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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      credit_notes: {
        Row: {
          amount_without_vat: number
          buyer_details: NonNullable<Json>
          credit_note_number: string
          email_claimed_at: string | null
          email_sent_at: string | null
          id: string
          invoice_id: string
          issue_date: string
          line_item: string
          order_id: string
          original_total: number
          reason: string
          refund_id: string
          remaining_total: number
          seller_details: NonNullable<Json>
          total_amount: number
          vat_amount: number
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          amount_without_vat: number
          buyer_details: NonNullable<Json>
          credit_note_number: string
          email_claimed_at?: string | null
          email_sent_at?: string | null
          id?: string
          invoice_id: string
          issue_date?: string
          line_item: string
          order_id: string
          original_total: number
          reason: string
          refund_id: string
          remaining_total: number
          seller_details: NonNullable<Json>
          total_amount: number
          vat_amount: number
          vat_rate?: number
        }
        Update: {
          amount_without_vat?: number
          buyer_details?: NonNullable<Json>
          credit_note_number?: string
          email_claimed_at?: string | null
          email_sent_at?: string | null
          id?: string
          invoice_id?: string
          issue_date?: string
          line_item?: string
          order_id?: string
          original_total?: number
          reason?: string
          refund_id?: string
          remaining_total?: number
          seller_details?: NonNullable<Json>
          total_amount?: number
          vat_amount?: number
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "credit_notes_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_notes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_notes_refund_id_fkey"
            columns: ["refund_id"]
            isOneToOne: true
            referencedRelation: "order_refunds"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          body: string
          id: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          id: string
          subject: string
          updated_at?: string
        }
        Update: {
          body?: string
          id?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      invoice_settings: {
        Row: {
          bank_iban: string
          bank_name: string
          company_address: string
          company_code: string
          company_name: string
          credit_last_number: number
          credit_series_prefix: string
          id: boolean
          is_vat_payer: boolean
          last_number: number
          series_prefix: string
          updated_at: string
          vat_code: string | null
        }
        ComputedFields: never
        Insert: {
          bank_iban?: string
          bank_name?: string
          company_address?: string
          company_code?: string
          company_name?: string
          credit_last_number?: number
          credit_series_prefix?: string
          id?: boolean
          is_vat_payer?: boolean
          last_number?: number
          series_prefix?: string
          updated_at?: string
          vat_code?: string | null
        }
        Update: {
          bank_iban?: string
          bank_name?: string
          company_address?: string
          company_code?: string
          company_name?: string
          credit_last_number?: number
          credit_series_prefix?: string
          id?: boolean
          is_vat_payer?: boolean
          last_number?: number
          series_prefix?: string
          updated_at?: string
          vat_code?: string | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount_without_vat: number
          buyer_details: NonNullable<Json>
          id: string
          invoice_number: string
          issue_date: string
          line_item: string
          order_id: string
          seller_details: NonNullable<Json>
          total_amount: number
          vat_amount: number
          vat_rate: number
        }
        ComputedFields: never
        Insert: {
          amount_without_vat: number
          buyer_details: NonNullable<Json>
          id?: string
          invoice_number: string
          issue_date?: string
          line_item: string
          order_id: string
          seller_details: NonNullable<Json>
          total_amount: number
          vat_amount: number
          vat_rate?: number
        }
        Update: {
          amount_without_vat?: number
          buyer_details?: NonNullable<Json>
          id?: string
          invoice_number?: string
          issue_date?: string
          line_item?: string
          order_id?: string
          seller_details?: NonNullable<Json>
          total_amount?: number
          vat_amount?: number
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_audit_logs: {
        Row: {
          action_type: string
          actor_id: string | null
          actor_name: string
          created_at: string
          description: string
          id: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          actor_id?: string | null
          actor_name: string
          created_at?: string
          description: string
          id?: string
          order_id: string
        }
        Update: {
          action_type?: string
          actor_id?: string | null
          actor_name?: string
          created_at?: string
          description?: string
          id?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_audit_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_refunds: {
        Row: {
          amount_cents: number
          event_at: string
          id: string
          montonio_refund_uuid: string
          order_id: string
          provider_created_at: string
          received_at: string
          status: string
          status_description: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          event_at: string
          id?: string
          montonio_refund_uuid: string
          order_id: string
          provider_created_at: string
          received_at?: string
          status: string
          status_description?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          event_at?: string
          id?: string
          montonio_refund_uuid?: string
          order_id?: string
          provider_created_at?: string
          received_at?: string
          status?: string
          status_description?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          assigned_member_id: string | null
          captured_amount_cents: number | null
          client_name: string | null
          client_type: string
          comment: string | null
          company_address: string | null
          company_code: string | null
          company_name: string | null
          completed_at: string | null
          contact_person: string | null
          created_at: string
          discount_amount: number
          discount_label: string | null
          documents_purged_at: string | null
          email: string
          file_paths: string[]
          first_name: string
          full_name: string | null
          id: string
          last_name: string
          montonio_uuid: string | null
          order_number: string
          original_price: number | null
          paid_at: string | null
          payment_email_claimed_at: string | null
          payment_email_sent_at: string | null
          payment_event_at: string | null
          payment_method: string | null
          payment_status: string
          phone: string
          plan_id: string
          plan_name: string
          price: number
          project_goal: string | null
          promo_code: string | null
          promo_code_id: string | null
          promo_note: string | null
          refunded_amount_cents: number
          refunded_at: string | null
          report_sent_at: string | null
          response_file_paths: string[]
          service_area: string | null
          status: string
          vat_code: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_member_id?: string | null
          captured_amount_cents?: number | null
          client_name?: string | null
          client_type?: string
          comment?: string | null
          company_address?: string | null
          company_code?: string | null
          company_name?: string | null
          completed_at?: string | null
          contact_person?: string | null
          created_at?: string
          discount_amount?: number
          discount_label?: string | null
          documents_purged_at?: string | null
          email: string
          file_paths?: string[]
          first_name?: string
          full_name?: string | null
          id?: string
          last_name?: string
          montonio_uuid?: string | null
          order_number: string
          original_price?: number | null
          paid_at?: string | null
          payment_email_claimed_at?: string | null
          payment_email_sent_at?: string | null
          payment_event_at?: string | null
          payment_method?: string | null
          payment_status?: string
          phone: string
          plan_id?: string
          plan_name: string
          price: number
          project_goal?: string | null
          promo_code?: string | null
          promo_code_id?: string | null
          promo_note?: string | null
          refunded_amount_cents?: number
          refunded_at?: string | null
          report_sent_at?: string | null
          response_file_paths?: string[]
          service_area?: string | null
          status?: string
          vat_code?: string | null
        }
        Update: {
          assigned_member_id?: string | null
          captured_amount_cents?: number | null
          client_name?: string | null
          client_type?: string
          comment?: string | null
          company_address?: string | null
          company_code?: string | null
          company_name?: string | null
          completed_at?: string | null
          contact_person?: string | null
          created_at?: string
          discount_amount?: number
          discount_label?: string | null
          documents_purged_at?: string | null
          email?: string
          file_paths?: string[]
          first_name?: string
          full_name?: string | null
          id?: string
          last_name?: string
          montonio_uuid?: string | null
          order_number?: string
          original_price?: number | null
          paid_at?: string | null
          payment_email_claimed_at?: string | null
          payment_email_sent_at?: string | null
          payment_event_at?: string | null
          payment_method?: string | null
          payment_status?: string
          phone?: string
          plan_id?: string
          plan_name?: string
          price?: number
          project_goal?: string | null
          promo_code?: string | null
          promo_code_id?: string | null
          promo_note?: string | null
          refunded_amount_cents?: number
          refunded_at?: string | null
          report_sent_at?: string | null
          response_file_paths?: string[]
          service_area?: string | null
          status?: string
          vat_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_assigned_member_id_fkey"
            columns: ["assigned_member_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_events: {
        Row: {
          amount_cents: number
          event_at: string
          event_key: string
          id: string
          order_id: string
          payment_status: string
          received_at: string
          refund_snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          event_at: string
          event_key: string
          id?: string
          order_id: string
          payment_status: string
          received_at?: string
          refund_snapshot?: NonNullable<Json>
        }
        Update: {
          amount_cents?: number
          event_at?: string
          event_key?: string
          id?: string
          order_id?: string
          payment_status?: string
          received_at?: string
          refund_snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "payment_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_prices: {
        Row: {
          description: string
          features: string[]
          id: string
          name: string
          plan_key: string
          popular: boolean
          price: number
          sale_active: boolean
          sale_allow_promo: boolean
          sale_badge: string | null
          sale_ends_at: string | null
          sale_starts_at: string | null
          sale_type: string
          sale_value: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          features?: string[]
          id?: string
          name: string
          plan_key: string
          popular?: boolean
          price: number
          sale_active?: boolean
          sale_allow_promo?: boolean
          sale_badge?: string | null
          sale_ends_at?: string | null
          sale_starts_at?: string | null
          sale_type?: string
          sale_value?: number | null
          updated_at?: string
        }
        Update: {
          description?: string
          features?: string[]
          id?: string
          name?: string
          plan_key?: string
          popular?: boolean
          price?: number
          sale_active?: boolean
          sale_allow_promo?: boolean
          sale_badge?: string | null
          sale_ends_at?: string | null
          sale_starts_at?: string | null
          sale_type?: string
          sale_value?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean
          max_uses: number | null
          note: string | null
          plan_key: string | null
          plan_keys: string[] | null
          prefix: string
          valid_from: string | null
          valid_to: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          discount_type: string
          discount_value: number
          id?: string
          is_active?: boolean
          max_uses?: number | null
          note?: string | null
          plan_key?: string | null
          plan_keys?: string[] | null
          prefix?: string
          valid_from?: string | null
          valid_to?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          max_uses?: number | null
          note?: string | null
          plan_key?: string | null
          plan_keys?: string[] | null
          prefix?: string
          valid_from?: string | null
          valid_to?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          badge_1: string
          badge_2: string
          badge_3: string
          badge_4: string
          id: boolean
          post_payment_info: string
          response_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badge_1?: string
          badge_2?: string
          badge_3?: string
          badge_4?: string
          id?: boolean
          post_payment_info?: string
          response_time?: string
          updated_at?: string
        }
        Update: {
          badge_1?: string
          badge_2?: string
          badge_3?: string
          badge_4?: string
          id?: boolean
          post_payment_info?: string
          response_time?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          email: string
          id: string
          is_active: boolean
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_active?: boolean
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      team_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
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
      [_ in never]: never
    }
    Functions: {
      change_team_order: {
        Args: {
          change_assignment?: boolean
          member_uuid?: string
          note_text?: string
          order_uuid: string
          response_path?: string
          work_status?: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      issue_credit_note: {
        Args: { refund_uuid: string }
        Returns: {
          amount_without_vat: number
          buyer_details: NonNullable<Json>
          credit_note_number: string
          email_claimed_at: string | null
          email_sent_at: string | null
          id: string
          invoice_id: string
          issue_date: string
          line_item: string
          order_id: string
          original_total: number
          reason: string
          refund_id: string
          remaining_total: number
          seller_details: NonNullable<Json>
          total_amount: number
          vat_amount: number
          vat_rate: number
        }
        SetofOptions: {
          from: "*"
          to: "credit_notes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      issue_invoice: {
        Args: { order_uuid: string }
        Returns: {
          amount_without_vat: number
          buyer_details: NonNullable<Json>
          id: string
          invoice_number: string
          issue_date: string
          line_item: string
          order_id: string
          seller_details: NonNullable<Json>
          total_amount: number
          vat_amount: number
          vat_rate: number
        }
        SetofOptions: {
          from: "*"
          to: "invoices"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      manage_team_member: {
        Args: {
          active: boolean
          display_name: string
          member_email: string
          new_role: string
          target_user: string
        }
        Returns: undefined
      }
      next_order_number: { Args: Record<PropertyKey, never>; Returns: string }
      record_montonio_event: {
        Args: {
          event_key: string
          new_status: string
          occurred_at: string
          order_reference: string
          provider_uuid: string
          refund_rows?: Json
          total_cents: number
        }
        Returns: Json
      }
      team_access: { Args: Record<PropertyKey, never>; Returns: string }
      team_order_exists: { Args: { order_text: string }; Returns: boolean }
      team_orders: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
