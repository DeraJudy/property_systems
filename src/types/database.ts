// Generated from the Supabase database (project Regwell). Do not edit by hand:
// regenerate when tables change.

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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      _rls_speed_policies_backup: {
        Row: {
          policyname: unknown
          qual: string | null
          saved_at: string | null
          schemaname: unknown
          tablename: unknown
          with_check: string | null
        }
        ComputedFields: never
        Insert: {
          policyname?: unknown
          qual?: string | null
          saved_at?: string | null
          schemaname?: unknown
          tablename?: unknown
          with_check?: string | null
        }
        Update: {
          policyname?: unknown
          qual?: string | null
          saved_at?: string | null
          schemaname?: unknown
          tablename?: unknown
          with_check?: string | null
        }
        Relationships: []
      }
      _rls_speed_services_backup: {
        Row: {
          policyname: unknown
          qual: string | null
          saved_at: string | null
          schemaname: unknown
          tablename: unknown
          with_check: string | null
        }
        ComputedFields: never
        Insert: {
          policyname?: unknown
          qual?: string | null
          saved_at?: string | null
          schemaname?: unknown
          tablename?: unknown
          with_check?: string | null
        }
        Update: {
          policyname?: unknown
          qual?: string | null
          saved_at?: string | null
          schemaname?: unknown
          tablename?: unknown
          with_check?: string | null
        }
        Relationships: []
      }
      _stage_b_global_access: {
        Row: {
          granted_at: string | null
          granted_by: string | null
          is_active: boolean | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          granted_at?: string | null
          granted_by?: string | null
          is_active?: boolean | null
          user_id?: string | null
        }
        Update: {
          granted_at?: string | null
          granted_by?: string | null
          is_active?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      _stage_b_memberships: {
        Row: {
          created_at: string | null
          created_by: string | null
          is_active: boolean | null
          organisation_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          is_active?: boolean | null
          organisation_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          is_active?: boolean | null
          organisation_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      _stage_b_moved_rows: {
        Row: {
          old_organisation_id: string
          row_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          old_organisation_id: string
          row_id: string
          table_name: string
        }
        Update: {
          old_organisation_id?: string
          row_id?: string
          table_name?: string
        }
        Relationships: []
      }
      _stage_b_organisations: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string | null
          name: string | null
          parent_organisation_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string | null
          name?: string | null
          parent_organisation_id?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string | null
          name?: string | null
          parent_organisation_id?: string | null
          status?: string | null
        }
        Relationships: []
      }
      _stage_b_user_roles: {
        Row: {
          created_at: string | null
          created_by: string | null
          role_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          role_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          role_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      _storage_private_backup: {
        Row: {
          kind: string | null
          name: unknown
          qual: string | null
          roles: string | null
          was_public: boolean | null
          with_check: string | null
        }
        ComputedFields: never
        Insert: {
          kind?: string | null
          name?: unknown
          qual?: string | null
          roles?: string | null
          was_public?: boolean | null
          with_check?: string | null
        }
        Update: {
          kind?: string | null
          name?: unknown
          qual?: string | null
          roles?: string | null
          was_public?: boolean | null
          with_check?: string | null
        }
        Relationships: []
      }
      audit_findings: {
        Row: {
          audit_id: string
          created_at: string
          department: string | null
          description: string | null
          due_date: string | null
          id: string
          number: string
          organisation_id: string | null
          owner_id: string | null
          owner_name: string | null
          risk_rating: Database["public"]["Enums"]["finding_risk_rating"] | null
          root_cause: string | null
          status: Database["public"]["Enums"]["finding_status"] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audit_id: string
          created_at?: string
          department?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          number: string
          organisation_id?: string | null
          owner_id?: string | null
          owner_name?: string | null
          risk_rating?:
            | Database["public"]["Enums"]["finding_risk_rating"]
            | null
          root_cause?: string | null
          status?: Database["public"]["Enums"]["finding_status"] | null
          title: string
          updated_at?: string
        }
        Update: {
          audit_id?: string
          created_at?: string
          department?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          number?: string
          organisation_id?: string | null
          owner_id?: string | null
          owner_name?: string | null
          risk_rating?:
            | Database["public"]["Enums"]["finding_risk_rating"]
            | null
          root_cause?: string | null
          status?: Database["public"]["Enums"]["finding_status"] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_findings_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "scheduled_audits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_findings_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_findings_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_email: string | null
          actor_name: string | null
          actor_user_id: string | null
          changed_fields: NonNullable<Json>
          created_at: string
          device_info: NonNullable<Json>
          endpoint: string | null
          event_type: string
          failure_reason: string | null
          http_method: string | null
          id: number
          ip_address: string | null
          metadata: NonNullable<Json>
          new_data: Json | null
          old_data: Json | null
          organisation_id: string | null
          reason: string | null
          record_id: string | null
          request_id: string | null
          session_id: string | null
          success: boolean
          table_name: string
          target_name: string | null
          target_type: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_name?: string | null
          actor_user_id?: string | null
          changed_fields?: NonNullable<Json>
          created_at?: string
          device_info?: NonNullable<Json>
          endpoint?: string | null
          event_type?: string
          failure_reason?: string | null
          http_method?: string | null
          id?: number
          ip_address?: string | null
          metadata?: NonNullable<Json>
          new_data?: Json | null
          old_data?: Json | null
          organisation_id?: string | null
          reason?: string | null
          record_id?: string | null
          request_id?: string | null
          session_id?: string | null
          success?: boolean
          table_name: string
          target_name?: string | null
          target_type?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_name?: string | null
          actor_user_id?: string | null
          changed_fields?: NonNullable<Json>
          created_at?: string
          device_info?: NonNullable<Json>
          endpoint?: string | null
          event_type?: string
          failure_reason?: string | null
          http_method?: string | null
          id?: number
          ip_address?: string | null
          metadata?: NonNullable<Json>
          new_data?: Json | null
          old_data?: Json | null
          organisation_id?: string | null
          reason?: string | null
          record_id?: string | null
          request_id?: string | null
          session_id?: string | null
          success?: boolean
          table_name?: string
          target_name?: string | null
          target_type?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_templates: {
        Row: {
          created_at: string
          framework: string
          id: string
          name: string
          question_count: number
          sections: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          framework: string
          id?: string
          name: string
          question_count?: number
          sections?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          framework?: string
          id?: string
          name?: string
          question_count?: number
          sections?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      coredocuments: {
        Row: {
          created_at: string | null
          id: string
          kind: string | null
          name: string
          organisation_id: string | null
          owner_id: string | null
          parent_id: string | null
          size: string | null
          storage_path: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          kind?: string | null
          name: string
          organisation_id?: string | null
          owner_id?: string | null
          parent_id?: string | null
          size?: string | null
          storage_path?: string | null
          type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          kind?: string | null
          name?: string
          organisation_id?: string | null
          owner_id?: string | null
          parent_id?: string | null
          size?: string | null
          storage_path?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "coredocuments_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coredocuments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "coredocuments"
            referencedColumns: ["id"]
          },
        ]
      }
      correspondence: {
        Row: {
          attachments: Json | null
          correspondence_date: string | null
          created_at: string
          id: string
          notes: string | null
          organisation_id: string | null
          service_user_id: string
          service_user_name: string | null
          support_worker_id: string | null
          support_worker_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          correspondence_date?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          service_user_id: string
          service_user_name?: string | null
          support_worker_id?: string | null
          support_worker_name?: string | null
          updated_at?: string
        }
        Update: {
          attachments?: Json | null
          correspondence_date?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          service_user_id?: string
          service_user_name?: string | null
          support_worker_id?: string | null
          support_worker_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "correspondence_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      councils: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      employees: {
        Row: {
          appraisal_doc_url: string | null
          compliance_checklist: NonNullable<Json>
          contact_info: string | null
          created_at: string | null
          dbs_completion_date: string | null
          dbs_number: string | null
          dbs_trace_notes_url: string | null
          dob: string | null
          evidence_address_url: string | null
          full_name: string | null
          id: string
          induction_checklist_url: string | null
          induction_completed_date: string | null
          insurance_url: string | null
          interview_notes_url: string | null
          job_role: string | null
          last_appraisal_date: string | null
          last_supervision_date: string | null
          organisation_id: string | null
          other_documents: Json | null
          personal_records: Json | null
          photo_id_url: string | null
          policies: Json | null
          profile_picture_url: string | null
          qualifications: Json | null
          qualifications_urls: string[] | null
          ref1_doc_url: string | null
          ref1_email: string | null
          ref1_name: string | null
          ref2_doc_url: string | null
          ref2_email: string | null
          ref2_name: string | null
          references_attachments: Json | null
          refs_verified_by_phone: boolean | null
          rtw_check_url: string | null
          sickness_disciplinary_urls: string[] | null
          signed_app_url: string | null
          staff_documents: Json | null
          start_date: string | null
          supervision_notes_urls: string[] | null
          supervisions: Json | null
          training_induction_records: Json | null
          training_record_url: string | null
          verification_details: string | null
        }
        ComputedFields: never
        Insert: {
          appraisal_doc_url?: string | null
          compliance_checklist?: NonNullable<Json>
          contact_info?: string | null
          created_at?: string | null
          dbs_completion_date?: string | null
          dbs_number?: string | null
          dbs_trace_notes_url?: string | null
          dob?: string | null
          evidence_address_url?: string | null
          full_name?: string | null
          id?: string
          induction_checklist_url?: string | null
          induction_completed_date?: string | null
          insurance_url?: string | null
          interview_notes_url?: string | null
          job_role?: string | null
          last_appraisal_date?: string | null
          last_supervision_date?: string | null
          organisation_id?: string | null
          other_documents?: Json | null
          personal_records?: Json | null
          photo_id_url?: string | null
          policies?: Json | null
          profile_picture_url?: string | null
          qualifications?: Json | null
          qualifications_urls?: string[] | null
          ref1_doc_url?: string | null
          ref1_email?: string | null
          ref1_name?: string | null
          ref2_doc_url?: string | null
          ref2_email?: string | null
          ref2_name?: string | null
          references_attachments?: Json | null
          refs_verified_by_phone?: boolean | null
          rtw_check_url?: string | null
          sickness_disciplinary_urls?: string[] | null
          signed_app_url?: string | null
          staff_documents?: Json | null
          start_date?: string | null
          supervision_notes_urls?: string[] | null
          supervisions?: Json | null
          training_induction_records?: Json | null
          training_record_url?: string | null
          verification_details?: string | null
        }
        Update: {
          appraisal_doc_url?: string | null
          compliance_checklist?: NonNullable<Json>
          contact_info?: string | null
          created_at?: string | null
          dbs_completion_date?: string | null
          dbs_number?: string | null
          dbs_trace_notes_url?: string | null
          dob?: string | null
          evidence_address_url?: string | null
          full_name?: string | null
          id?: string
          induction_checklist_url?: string | null
          induction_completed_date?: string | null
          insurance_url?: string | null
          interview_notes_url?: string | null
          job_role?: string | null
          last_appraisal_date?: string | null
          last_supervision_date?: string | null
          organisation_id?: string | null
          other_documents?: Json | null
          personal_records?: Json | null
          photo_id_url?: string | null
          policies?: Json | null
          profile_picture_url?: string | null
          qualifications?: Json | null
          qualifications_urls?: string[] | null
          ref1_doc_url?: string | null
          ref1_email?: string | null
          ref1_name?: string | null
          ref2_doc_url?: string | null
          ref2_email?: string | null
          ref2_name?: string | null
          references_attachments?: Json | null
          refs_verified_by_phone?: boolean | null
          rtw_check_url?: string | null
          sickness_disciplinary_urls?: string[] | null
          signed_app_url?: string | null
          staff_documents?: Json | null
          start_date?: string | null
          supervision_notes_urls?: string[] | null
          supervisions?: Json | null
          training_induction_records?: Json | null
          training_record_url?: string | null
          verification_details?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          attachments: NonNullable<Json>
          category: string
          created_at: string
          created_by: string
          expense_date: string
          id: string
          notes: string | null
          organisation_id: string | null
          property_id: string | null
          supplier: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          attachments?: NonNullable<Json>
          category: string
          created_at?: string
          created_by: string
          expense_date: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          property_id?: string | null
          supplier?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          attachments?: NonNullable<Json>
          category?: string
          created_at?: string
          created_by?: string
          expense_date?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          property_id?: string | null
          supplier?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      expiring_links: {
        Row: {
          allowed_email: string
          created_at: string
          custom_message: string | null
          expires_at: string
          id: string
          organisation_id: string | null
          original_url: string
        }
        ComputedFields: never
        Insert: {
          allowed_email: string
          created_at?: string
          custom_message?: string | null
          expires_at: string
          id?: string
          organisation_id?: string | null
          original_url: string
        }
        Update: {
          allowed_email?: string
          created_at?: string
          custom_message?: string | null
          expires_at?: string
          id?: string
          organisation_id?: string | null
          original_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "expiring_links_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      files: {
        Row: {
          created_at: string
          id: string
          kind: string | null
          modified_at: string
          name: string
          organisation_id: string | null
          owner_id: string | null
          parent_id: string | null
          size: string | null
          storage_path: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind?: string | null
          modified_at?: string
          name: string
          organisation_id?: string | null
          owner_id?: string | null
          parent_id?: string | null
          size?: string | null
          storage_path?: string | null
          type?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string | null
          modified_at?: string
          name?: string
          organisation_id?: string | null
          owner_id?: string | null
          parent_id?: string | null
          size?: string | null
          storage_path?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "files_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "files_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "files"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_documents: {
        Row: {
          additional_docs: Json | null
          contract_expiry: string | null
          contract_url: string | null
          dbs_certificate_url: string | null
          dbs_check_number: string | null
          id: string
          induction_date: string | null
          induction_status: string | null
          police_check_url: string | null
          reference_1: Json | null
          reference_2: Json | null
          training_score: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          additional_docs?: Json | null
          contract_expiry?: string | null
          contract_url?: string | null
          dbs_certificate_url?: string | null
          dbs_check_number?: string | null
          id: string
          induction_date?: string | null
          induction_status?: string | null
          police_check_url?: string | null
          reference_1?: Json | null
          reference_2?: Json | null
          training_score?: number | null
          updated_at?: string | null
        }
        Update: {
          additional_docs?: Json | null
          contract_expiry?: string | null
          contract_url?: string | null
          dbs_certificate_url?: string | null
          dbs_check_number?: string | null
          id?: string
          induction_date?: string | null
          induction_status?: string | null
          police_check_url?: string | null
          reference_1?: Json | null
          reference_2?: Json | null
          training_score?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hr_documents_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inbox: {
        Row: {
          created_at: string | null
          id: string
          kind: string | null
          name: string
          organisation_id: string | null
          owner_id: string | null
          parent_id: string | null
          size: string | null
          storage_path: string | null
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          kind?: string | null
          name: string
          organisation_id?: string | null
          owner_id?: string | null
          parent_id?: string | null
          size?: string | null
          storage_path?: string | null
          type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          kind?: string | null
          name?: string
          organisation_id?: string | null
          owner_id?: string | null
          parent_id?: string | null
          size?: string | null
          storage_path?: string | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inbox_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbox_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "inbox"
            referencedColumns: ["id"]
          },
        ]
      }
      "Independence Journey": {
        Row: {
          additional_evidence: Json | null
          created_at: string | null
          doc_url: string | null
          id: string
          kws_id: string | null
          kws_name: string | null
          media_url: string | null
          organisation_id: string
          service_user_id: string | null
          service_user_notes: string | null
          service_user_signature: string | null
          session_date: string | null
          support_worker_notes: string | null
          support_worker_signature: string | null
        }
        ComputedFields: never
        Insert: {
          additional_evidence?: Json | null
          created_at?: string | null
          doc_url?: string | null
          id?: string
          kws_id?: string | null
          kws_name?: string | null
          media_url?: string | null
          organisation_id: string
          service_user_id?: string | null
          service_user_notes?: string | null
          service_user_signature?: string | null
          session_date?: string | null
          support_worker_notes?: string | null
          support_worker_signature?: string | null
        }
        Update: {
          additional_evidence?: Json | null
          created_at?: string | null
          doc_url?: string | null
          id?: string
          kws_id?: string | null
          kws_name?: string | null
          media_url?: string | null
          organisation_id?: string
          service_user_id?: string | null
          service_user_notes?: string | null
          service_user_signature?: string | null
          session_date?: string | null
          support_worker_notes?: string | null
          support_worker_signature?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "Independence Journey_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "independence_journey_org_fk"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      kws_documents: {
        Row: {
          created_at: string
          doc_url: string | null
          file_name: string
          file_url: string
          id: string
          kws_name: string | null
          media_url: string | null
          organisation_id: string | null
          original_name: string | null
          service_user_id: string | null
          type: Database["public"]["Enums"]["document_type"]
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_url?: string | null
          file_name: string
          file_url: string
          id?: string
          kws_name?: string | null
          media_url?: string | null
          organisation_id?: string | null
          original_name?: string | null
          service_user_id?: string | null
          type?: Database["public"]["Enums"]["document_type"]
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          doc_url?: string | null
          file_name?: string
          file_url?: string
          id?: string
          kws_name?: string | null
          media_url?: string | null
          organisation_id?: string | null
          original_name?: string | null
          service_user_id?: string | null
          type?: Database["public"]["Enums"]["document_type"]
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kws_documents_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kws_documents_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_users"
            referencedColumns: ["id"]
          },
        ]
      }
      kws_finalized_records: {
        Row: {
          created_at: string
          doc_storage_path: string | null
          doc_url: string | null
          engagement: string | null
          id: string
          is_manual_entry: boolean | null
          kws_name: string
          media_storage_path: string | null
          media_url: string | null
          organisation_id: string | null
          service_user_id: string | null
          service_user_signature: string | null
          session_date: string
          session_notes: string | null
          support_worker_name: string | null
          support_worker_signature: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_storage_path?: string | null
          doc_url?: string | null
          engagement?: string | null
          id?: string
          is_manual_entry?: boolean | null
          kws_name: string
          media_storage_path?: string | null
          media_url?: string | null
          organisation_id?: string | null
          service_user_id?: string | null
          service_user_signature?: string | null
          session_date: string
          session_notes?: string | null
          support_worker_name?: string | null
          support_worker_signature?: string | null
        }
        Update: {
          created_at?: string
          doc_storage_path?: string | null
          doc_url?: string | null
          engagement?: string | null
          id?: string
          is_manual_entry?: boolean | null
          kws_name?: string
          media_storage_path?: string | null
          media_url?: string | null
          organisation_id?: string | null
          service_user_id?: string | null
          service_user_signature?: string | null
          session_date?: string
          session_notes?: string | null
          support_worker_name?: string | null
          support_worker_signature?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kws_finalized_records_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kws_finalized_records_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_user_intake_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      location_risk_assessments: {
        Row: {
          assessment_name: string
          created_at: string
          document_url: string
          id: string
          organisation_id: string | null
          property_id: string | null
        }
        ComputedFields: never
        Insert: {
          assessment_name: string
          created_at?: string
          document_url: string
          id?: string
          organisation_id?: string | null
          property_id?: string | null
        }
        Update: {
          assessment_name?: string
          created_at?: string
          document_url?: string
          id?: string
          organisation_id?: string | null
          property_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "location_risk_assessments_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "location_risk_assessments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_jobs: {
        Row: {
          closed_at: string | null
          created_at: string
          created_by: string | null
          description: string
          evidence_file_name: string | null
          evidence_path: string | null
          id: string
          job_title: string
          opened_at: string
          organisation_id: string
          priority: string
          property_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          evidence_file_name?: string | null
          evidence_path?: string | null
          id?: string
          job_title: string
          opened_at?: string
          organisation_id: string
          priority?: string
          property_id: string
          updated_at?: string
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          evidence_file_name?: string | null
          evidence_path?: string | null
          id?: string
          job_title?: string
          opened_at?: string
          organisation_id?: string
          priority?: string
          property_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_jobs_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_jobs_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      missing_episodes: {
        Row: {
          circumstances: string
          clothing_description: string | null
          created_at: string
          id: string
          immediate_risk: string
          last_seen_at: string
          last_seen_location: string | null
          organisation_id: string
          police_contact_method: string | null
          police_notified: boolean
          police_reference: string | null
          protocol_checked: boolean
          reported_by: string
          return_notes: string | null
          returned_at: string | null
          service_user_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          circumstances: string
          clothing_description?: string | null
          created_at?: string
          id?: string
          immediate_risk: string
          last_seen_at: string
          last_seen_location?: string | null
          organisation_id: string
          police_contact_method?: string | null
          police_notified?: boolean
          police_reference?: string | null
          protocol_checked?: boolean
          reported_by?: string
          return_notes?: string | null
          returned_at?: string | null
          service_user_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          circumstances?: string
          clothing_description?: string | null
          created_at?: string
          id?: string
          immediate_risk?: string
          last_seen_at?: string
          last_seen_location?: string | null
          organisation_id?: string
          police_contact_method?: string | null
          police_notified?: boolean
          police_reference?: string | null
          protocol_checked?: boolean
          reported_by?: string
          return_notes?: string | null
          returned_at?: string | null
          service_user_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "missing_episodes_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missing_episodes_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      my_voice: {
        Row: {
          attachments: Json | null
          created_at: string
          how_you_were_told: string | null
          id: string
          my_voice_date: string | null
          notes: string | null
          organisation_id: string | null
          service_user_id: string
          service_user_name: string | null
          status: string | null
          support_worker_id: string | null
          support_worker_name: string | null
          updated_at: string
          we_did: string | null
          you_said: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          created_at?: string
          how_you_were_told?: string | null
          id?: string
          my_voice_date?: string | null
          notes?: string | null
          organisation_id?: string | null
          service_user_id: string
          service_user_name?: string | null
          status?: string | null
          support_worker_id?: string | null
          support_worker_name?: string | null
          updated_at?: string
          we_did?: string | null
          you_said?: string | null
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          how_you_were_told?: string | null
          id?: string
          my_voice_date?: string | null
          notes?: string | null
          organisation_id?: string | null
          service_user_id?: string
          service_user_name?: string | null
          status?: string | null
          support_worker_id?: string | null
          support_worker_name?: string | null
          updated_at?: string
          we_did?: string | null
          you_said?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "my_voice_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_compliance_items: {
        Row: {
          completed_at: string | null
          created_at: string
          document_name: string | null
          document_path: string | null
          documents: NonNullable<Json>
          effective_date: string | null
          expiry_date: string | null
          id: string
          is_applicable: boolean
          item_key: string
          item_name: string
          notes: string | null
          org_id: string
          review_date: string | null
          section: string
          source_reference: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          document_name?: string | null
          document_path?: string | null
          documents?: NonNullable<Json>
          effective_date?: string | null
          expiry_date?: string | null
          id?: string
          is_applicable?: boolean
          item_key: string
          item_name: string
          notes?: string | null
          org_id: string
          review_date?: string | null
          section: string
          source_reference?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          document_name?: string | null
          document_path?: string | null
          documents?: NonNullable<Json>
          effective_date?: string | null
          expiry_date?: string | null
          id?: string
          is_applicable?: boolean
          item_key?: string
          item_name?: string
          notes?: string | null
          org_id?: string
          review_date?: string | null
          section?: string
          source_reference?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "org_compliance_items_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_memberships: {
        Row: {
          created_at: string
          created_by: string | null
          is_active: boolean
          organisation_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          is_active?: boolean
          organisation_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          is_active?: boolean
          organisation_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisation_memberships_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisations: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          name: string
          parent_organisation_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          name: string
          parent_organisation_id?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          name?: string
          parent_organisation_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organisations_parent_organisation_id_fkey"
            columns: ["parent_organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      pa_notifications: {
        Row: {
          id: string
          organisation_id: string | null
          recipients: string[]
          sent_at: string
          sent_by: string | null
          support_log_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          organisation_id?: string | null
          recipients?: string[]
          sent_at?: string
          sent_by?: string | null
          support_log_id: string
        }
        Update: {
          id?: string
          organisation_id?: string | null
          recipients?: string[]
          sent_at?: string
          sent_by?: string | null
          support_log_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pa_notifications_support_log_id_fkey"
            columns: ["support_log_id"]
            isOneToOne: false
            referencedRelation: "support_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      page_permissions: {
        Row: {
          created_at: string
          page_id: string
          permission_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          page_id: string
          permission_id: string
        }
        Update: {
          created_at?: string
          page_id?: string
          permission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_permissions_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          category: string
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean
          is_system: boolean
          key: string
          name: string
          route: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          is_system?: boolean
          key: string
          name: string
          route: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          is_system?: boolean
          key?: string
          name?: string
          route?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          action: string
          category: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_system: boolean
          key: string
          name: string
          resource: string
          route: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_system?: boolean
          key: string
          name: string
          resource: string
          route?: string | null
          updated_at?: string
        }
        Update: {
          action?: string
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_system?: boolean
          key?: string
          name?: string
          resource?: string
          route?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          phone_number: string | null
          role: string | null
          role_id: string
          status: Database["public"]["Enums"]["user_status"] | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          phone_number?: string | null
          role?: string | null
          role_id: string
          status?: Database["public"]["Enums"]["user_status"] | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          phone_number?: string | null
          role?: string | null
          role_id?: string
          status?: Database["public"]["Enums"]["user_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          address: string | null
          category: string | null
          city: string | null
          created_at: string | null
          created_by: string | null
          floor_plan_url: string | null
          id: string
          image_url: string | null
          insurance_url: string | null
          lease_url: string | null
          manager: string | null
          organisation: string | null
          organisation_id: string | null
          postcode: string | null
          property_name: string | null
          rent: number | null
          rooms: number | null
          service_id: string | null
          status: string | null
          tenant_name: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          category?: string | null
          city?: string | null
          created_at?: string | null
          created_by?: string | null
          floor_plan_url?: string | null
          id?: string
          image_url?: string | null
          insurance_url?: string | null
          lease_url?: string | null
          manager?: string | null
          organisation?: string | null
          organisation_id?: string | null
          postcode?: string | null
          property_name?: string | null
          rent?: number | null
          rooms?: number | null
          service_id?: string | null
          status?: string | null
          tenant_name?: string | null
        }
        Update: {
          address?: string | null
          category?: string | null
          city?: string | null
          created_at?: string | null
          created_by?: string | null
          floor_plan_url?: string | null
          id?: string
          image_url?: string | null
          insurance_url?: string | null
          lease_url?: string | null
          manager?: string | null
          organisation?: string | null
          organisation_id?: string | null
          postcode?: string | null
          property_name?: string | null
          rent?: number | null
          rooms?: number | null
          service_id?: string | null
          status?: string | null
          tenant_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_properties_manager"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_category_fkey"
            columns: ["category"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      property_certificates: {
        Row: {
          certificate_type: string | null
          created_at: string | null
          document_url: string | null
          expiry_date: string | null
          id: string
          organisation_id: string | null
          property_id: string | null
        }
        ComputedFields: never
        Insert: {
          certificate_type?: string | null
          created_at?: string | null
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          organisation_id?: string | null
          property_id?: string | null
        }
        Update: {
          certificate_type?: string | null
          created_at?: string | null
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          organisation_id?: string | null
          property_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_certificates_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_certificates_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_conditions: {
        Row: {
          attachments: Json | null
          condition_date: string | null
          created_at: string
          id: string
          notes: string | null
          organisation_id: string | null
          property_id: string
          support_worker_id: string | null
          support_worker_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          condition_date?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          property_id: string
          support_worker_id?: string | null
          support_worker_name?: string | null
          updated_at?: string
        }
        Update: {
          attachments?: Json | null
          condition_date?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          property_id?: string
          support_worker_id?: string | null
          support_worker_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_conditions_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_conditions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_rooms: {
        Row: {
          created_at: string | null
          id: string
          move_in_date: string | null
          organisation_id: string | null
          property_id: string
          room_name: string
          service_user_id: string | null
          service_user_name: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          move_in_date?: string | null
          organisation_id?: string | null
          property_id: string
          room_name: string
          service_user_id?: string | null
          service_user_name?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          move_in_date?: string | null
          organisation_id?: string | null
          property_id?: string
          room_name?: string
          service_user_id?: string | null
          service_user_name?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_rooms_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_rooms_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_rooms_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      property_tile_applicability: {
        Row: {
          id: string
          is_applicable: boolean
          organisation_id: string
          property_id: string
          tile_key: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_applicable?: boolean
          organisation_id: string
          property_id: string
          tile_key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          is_applicable?: boolean
          organisation_id?: string
          property_id?: string
          tile_key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_tile_applicability_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_tile_applicability_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_issues: {
        Row: {
          action_plan: string
          created_at: string
          evidence_urls: string[] | null
          id: string
          issue: string
          organisation_id: string | null
          owner: string
          owner_id: string | null
          rag_status: string
          target_date: string
        }
        ComputedFields: never
        Insert: {
          action_plan: string
          created_at?: string
          evidence_urls?: string[] | null
          id?: string
          issue: string
          organisation_id?: string | null
          owner: string
          owner_id?: string | null
          rag_status: string
          target_date: string
        }
        Update: {
          action_plan?: string
          created_at?: string
          evidence_urls?: string[] | null
          id?: string
          issue?: string
          organisation_id?: string | null
          owner?: string
          owner_id?: string | null
          rag_status?: string
          target_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_issues_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qa_issues_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      qualityassurance: {
        Row: {
          attachments: Json | null
          created_at: string
          id: string
          notes: string | null
          organisation_id: string | null
          qualityassurance_date: string | null
          service_user_id: string
          service_user_name: string | null
          support_worker_id: string | null
          support_worker_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          created_at?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          qualityassurance_date?: string | null
          service_user_id: string
          service_user_name?: string | null
          support_worker_id?: string | null
          support_worker_name?: string | null
          updated_at?: string
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          qualityassurance_date?: string | null
          service_user_id?: string
          service_user_name?: string | null
          support_worker_id?: string | null
          support_worker_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qualityassurance_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      resident_referrals: {
        Row: {
          approved_at: string | null
          created_at: string
          created_by: string | null
          data: NonNullable<Json>
          decision: string | null
          id: string
          organisation_id: string
          sections_done: number
          service_user_id: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          created_at?: string
          created_by?: string | null
          data?: NonNullable<Json>
          decision?: string | null
          id?: string
          organisation_id: string
          sections_done?: number
          service_user_id: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          approved_at?: string | null
          created_at?: string
          created_by?: string | null
          data?: NonNullable<Json>
          decision?: string | null
          id?: string
          organisation_id?: string
          sections_done?: number
          service_user_id?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resident_referrals_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resident_referrals_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: true
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      resident_tile_form_versions: {
        Row: {
          created_at: string
          created_by: string | null
          data: NonNullable<Json>
          form_id: string
          id: string
          organisation_id: string
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data: NonNullable<Json>
          form_id: string
          id?: string
          organisation_id: string
          reason: string
          status: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data?: NonNullable<Json>
          form_id?: string
          id?: string
          organisation_id?: string
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "resident_tile_form_versions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "resident_tile_forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resident_tile_form_versions_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      resident_tile_forms: {
        Row: {
          approved_at: string | null
          created_at: string
          created_by: string | null
          data: NonNullable<Json>
          form_key: string
          id: string
          organisation_id: string
          sections_done: number
          sections_total: number
          service_user_id: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          created_at?: string
          created_by?: string | null
          data?: NonNullable<Json>
          form_key: string
          id?: string
          organisation_id: string
          sections_done?: number
          sections_total?: number
          service_user_id: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          approved_at?: string | null
          created_at?: string
          created_by?: string | null
          data?: NonNullable<Json>
          form_key?: string
          id?: string
          organisation_id?: string
          sections_done?: number
          sections_total?: number
          service_user_id?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resident_tile_forms_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resident_tile_forms_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      risk_assessments: {
        Row: {
          attachments: Json | null
          created_at: string
          id: string
          notes: string | null
          organisation_id: string | null
          property_id: string
          risk_assessment_name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          created_at?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          property_id: string
          risk_assessment_name: string
          status?: string
          updated_at?: string
        }
        Update: {
          attachments?: Json | null
          created_at?: string
          id?: string
          notes?: string | null
          organisation_id?: string | null
          property_id?: string
          risk_assessment_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "risk_assessments_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "risk_assessments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          permission_id: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          permission_id: string
          role_id: string
        }
        Update: {
          created_at?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_system: boolean
          key: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_system?: boolean
          key: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_system?: boolean
          key?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      room_occupancy_history: {
        Row: {
          created_at: string | null
          departure_reason: string | null
          id: string
          move_in_date: string
          move_out_date: string | null
          notes: string | null
          organisation_id: string | null
          property_id: string | null
          room_id: string | null
          service_user_id: string | null
          service_user_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          departure_reason?: string | null
          id?: string
          move_in_date: string
          move_out_date?: string | null
          notes?: string | null
          organisation_id?: string | null
          property_id?: string | null
          room_id?: string | null
          service_user_id?: string | null
          service_user_name: string
        }
        Update: {
          created_at?: string | null
          departure_reason?: string | null
          id?: string
          move_in_date?: string
          move_out_date?: string | null
          notes?: string | null
          organisation_id?: string | null
          property_id?: string | null
          room_id?: string | null
          service_user_id?: string | null
          service_user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_occupancy_history_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_occupancy_history_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_occupancy_history_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "property_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_occupancy_history_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          id: string
          is_occupied: boolean | null
          organisation_id: string | null
          property_id: string | null
          room_number: string | null
          service_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_occupied?: boolean | null
          organisation_id?: string | null
          property_id?: string | null
          room_number?: string | null
          service_user_id?: string | null
        }
        Update: {
          id?: string
          is_occupied?: boolean | null
          organisation_id?: string | null
          property_id?: string | null
          room_number?: string | null
          service_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rooms_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rooms_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rooms_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_users"
            referencedColumns: ["id"]
          },
        ]
      }
      scans: {
        Row: {
          assigned_to: string
          created_at: string
          description: string
          from_user: string
          id: string
          organisation_id: string | null
          priority: string
          scan_attachment_url: string | null
          status: string
          subject: string
          type: string
          written_by: string
        }
        ComputedFields: never
        Insert: {
          assigned_to: string
          created_at?: string
          description: string
          from_user: string
          id?: string
          organisation_id?: string | null
          priority: string
          scan_attachment_url?: string | null
          status?: string
          subject: string
          type: string
          written_by: string
        }
        Update: {
          assigned_to?: string
          created_at?: string
          description?: string
          from_user?: string
          id?: string
          organisation_id?: string | null
          priority?: string
          scan_attachment_url?: string | null
          status?: string
          subject?: string
          type?: string
          written_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "scans_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_audits: {
        Row: {
          auditor_name: string | null
          client: string | null
          created_at: string
          department: string | null
          due_date: string
          frequency: Database["public"]["Enums"]["audit_frequency"]
          id: string
          name: string
          organisation_id: string | null
          status: Database["public"]["Enums"]["audit_status"]
          template_id: string | null
          trigger_day_of_week: number | null
          type: Database["public"]["Enums"]["audit_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auditor_name?: string | null
          client?: string | null
          created_at?: string
          department?: string | null
          due_date: string
          frequency?: Database["public"]["Enums"]["audit_frequency"]
          id?: string
          name: string
          organisation_id?: string | null
          status?: Database["public"]["Enums"]["audit_status"]
          template_id?: string | null
          trigger_day_of_week?: number | null
          type?: Database["public"]["Enums"]["audit_type"]
          updated_at?: string
        }
        Update: {
          auditor_name?: string | null
          client?: string | null
          created_at?: string
          department?: string | null
          due_date?: string
          frequency?: Database["public"]["Enums"]["audit_frequency"]
          id?: string
          name?: string
          organisation_id?: string | null
          status?: Database["public"]["Enums"]["audit_status"]
          template_id?: string | null
          trigger_day_of_week?: number | null
          type?: Database["public"]["Enums"]["audit_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_audits_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      serious_incidents: {
        Row: {
          actions_taken: string
          attachments: Json | null
          created_at: string
          id: string
          incident_date: string
          notes: string
          organisation_id: string | null
          service_user_id: string | null
          service_user_name: string
          support_worker_id: string | null
          support_worker_name: string
        }
        ComputedFields: never
        Insert: {
          actions_taken?: string
          attachments?: Json | null
          created_at?: string
          id?: string
          incident_date?: string
          notes: string
          organisation_id?: string | null
          service_user_id?: string | null
          service_user_name: string
          support_worker_id?: string | null
          support_worker_name: string
        }
        Update: {
          actions_taken?: string
          attachments?: Json | null
          created_at?: string
          id?: string
          incident_date?: string
          notes?: string
          organisation_id?: string | null
          service_user_id?: string | null
          service_user_name?: string
          support_worker_id?: string | null
          support_worker_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "serious_incidents_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "serious_incidents_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      service_user_intake: {
        Row: {
          about_file_path: string | null
          about_file_url: string | null
          about_me: string | null
          accommodation_section_documents: Json | null
          additional_documents: Json | null
          allergies: string | null
          college_name: string | null
          contact_number: string | null
          created_at: string
          dentist: string | null
          dob: string | null
          education_documents: Json | null
          educationdocuments: Json | null
          email: string | null
          ethnic_group: string | null
          ethnic_origin: string | null
          forensic_background: string | null
          gender: string | null
          governing_body: string | null
          gp: string | null
          healthwellbeing: Json | null
          id: string
          identitystatus_documents: Json | null
          independence_money_documents: Json | null
          Independence_passport: Json | null
          interview_precautions: string | null
          is_in_college: boolean | null
          is_smoker: boolean | null
          key_worker: string | null
          medication_treatment_details: string | null
          mental_health_act_status: string | null
          mental_health_history: string | null
          nhs_number: string | null
          ni_number: string | null
          nok_address: string | null
          nok_email: string | null
          nok_name: string | null
          nok_phone: string | null
          nok_relationship: string | null
          onboarding_documents: Json | null
          optician: string | null
          organisation_id: string | null
          outcomes_documents: Json | null
          pa_email: string | null
          pa_name: string | null
          physical_health_history: string | null
          professional_feedback_documents: Json | null
          profile_image_path: string | null
          profile_image_url: string | null
          property_id: string | null
          property_name: string | null
          risk_of_harm_from_others: string | null
          safeguarding_documents: Json | null
          service_user_name: string
          social_worker_details: string | null
          social_worker_email: string | null
          social_worker_phone: string | null
          status: string | null
          support_planning_documents: Json | null
          yp_guide: Json | null
        }
        ComputedFields: never
        Insert: {
          about_file_path?: string | null
          about_file_url?: string | null
          about_me?: string | null
          accommodation_section_documents?: Json | null
          additional_documents?: Json | null
          allergies?: string | null
          college_name?: string | null
          contact_number?: string | null
          created_at?: string
          dentist?: string | null
          dob?: string | null
          education_documents?: Json | null
          educationdocuments?: Json | null
          email?: string | null
          ethnic_group?: string | null
          ethnic_origin?: string | null
          forensic_background?: string | null
          gender?: string | null
          governing_body?: string | null
          gp?: string | null
          healthwellbeing?: Json | null
          id?: string
          identitystatus_documents?: Json | null
          independence_money_documents?: Json | null
          Independence_passport?: Json | null
          interview_precautions?: string | null
          is_in_college?: boolean | null
          is_smoker?: boolean | null
          key_worker?: string | null
          medication_treatment_details?: string | null
          mental_health_act_status?: string | null
          mental_health_history?: string | null
          nhs_number?: string | null
          ni_number?: string | null
          nok_address?: string | null
          nok_email?: string | null
          nok_name?: string | null
          nok_phone?: string | null
          nok_relationship?: string | null
          onboarding_documents?: Json | null
          optician?: string | null
          organisation_id?: string | null
          outcomes_documents?: Json | null
          pa_email?: string | null
          pa_name?: string | null
          physical_health_history?: string | null
          professional_feedback_documents?: Json | null
          profile_image_path?: string | null
          profile_image_url?: string | null
          property_id?: string | null
          property_name?: string | null
          risk_of_harm_from_others?: string | null
          safeguarding_documents?: Json | null
          service_user_name: string
          social_worker_details?: string | null
          social_worker_email?: string | null
          social_worker_phone?: string | null
          status?: string | null
          support_planning_documents?: Json | null
          yp_guide?: Json | null
        }
        Update: {
          about_file_path?: string | null
          about_file_url?: string | null
          about_me?: string | null
          accommodation_section_documents?: Json | null
          additional_documents?: Json | null
          allergies?: string | null
          college_name?: string | null
          contact_number?: string | null
          created_at?: string
          dentist?: string | null
          dob?: string | null
          education_documents?: Json | null
          educationdocuments?: Json | null
          email?: string | null
          ethnic_group?: string | null
          ethnic_origin?: string | null
          forensic_background?: string | null
          gender?: string | null
          governing_body?: string | null
          gp?: string | null
          healthwellbeing?: Json | null
          id?: string
          identitystatus_documents?: Json | null
          independence_money_documents?: Json | null
          Independence_passport?: Json | null
          interview_precautions?: string | null
          is_in_college?: boolean | null
          is_smoker?: boolean | null
          key_worker?: string | null
          medication_treatment_details?: string | null
          mental_health_act_status?: string | null
          mental_health_history?: string | null
          nhs_number?: string | null
          ni_number?: string | null
          nok_address?: string | null
          nok_email?: string | null
          nok_name?: string | null
          nok_phone?: string | null
          nok_relationship?: string | null
          onboarding_documents?: Json | null
          optician?: string | null
          organisation_id?: string | null
          outcomes_documents?: Json | null
          pa_email?: string | null
          pa_name?: string | null
          physical_health_history?: string | null
          professional_feedback_documents?: Json | null
          profile_image_path?: string | null
          profile_image_url?: string | null
          property_id?: string | null
          property_name?: string | null
          risk_of_harm_from_others?: string | null
          safeguarding_documents?: Json | null
          service_user_name?: string
          social_worker_details?: string | null
          social_worker_email?: string | null
          social_worker_phone?: string | null
          status?: string | null
          support_planning_documents?: Json | null
          yp_guide?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "service_user_intake_governing_body_fkey"
            columns: ["governing_body"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_user_intake_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_user_intake_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      service_user_onboarding_evidence: {
        Row: {
          checklist_key: string
          covered_points: string[]
          created_at: string
          created_by: string
          delivery_method: string | null
          event_type: string
          evidence_path: string | null
          evidence_url: string | null
          id: string
          notes: string | null
          occurred_at: string
          organisation_id: string
          service_user_id: string
          updated_at: string
          young_person_declined_reason: string | null
          young_person_signature: string | null
        }
        ComputedFields: never
        Insert: {
          checklist_key: string
          covered_points?: string[]
          created_at?: string
          created_by?: string
          delivery_method?: string | null
          event_type: string
          evidence_path?: string | null
          evidence_url?: string | null
          id?: string
          notes?: string | null
          occurred_at?: string
          organisation_id: string
          service_user_id: string
          updated_at?: string
          young_person_declined_reason?: string | null
          young_person_signature?: string | null
        }
        Update: {
          checklist_key?: string
          covered_points?: string[]
          created_at?: string
          created_by?: string
          delivery_method?: string | null
          event_type?: string
          evidence_path?: string | null
          evidence_url?: string | null
          id?: string
          notes?: string | null
          occurred_at?: string
          organisation_id?: string
          service_user_id?: string
          updated_at?: string
          young_person_declined_reason?: string | null
          young_person_signature?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_user_onboarding_evidence_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_user_onboarding_evidence_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      service_user_portal_access: {
        Row: {
          auth_user_id: string
          created_at: string
          enabled: boolean
          id: string
          last_login_at: string | null
          service_user_id: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id: string
          created_at?: string
          enabled?: boolean
          id?: string
          last_login_at?: string | null
          service_user_id: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          auth_user_id?: string
          created_at?: string
          enabled?: boolean
          id?: string
          last_login_at?: string | null
          service_user_id?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_user_portal_access_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: true
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      service_users: {
        Row: {
          age: number | null
          allergies: string | null
          approved_by: string | null
          assigned_room: string | null
          assigned_room_id: string | null
          assigned_to: string | null
          avatar_url: string | null
          benefit_amount: number | null
          benefit_frequency: string | null
          benefit_letter_url: string | null
          benefit_type: string | null
          contact_no: string | null
          contracted_hours: number | null
          created_at: string | null
          created_by: string | null
          dob: string | null
          email: string | null
          employer_name: string | null
          ethnic_group: string | null
          ethnic_origin: string | null
          first_name: string | null
          forensic_background: string | null
          gender: string | null
          id: string
          id_verification_url: string | null
          interview_precautions: string | null
          is_employed: boolean | null
          is_smoker: string | null
          job_title: string | null
          medication_details: string | null
          mental_health_history: string | null
          nhs_number: string | null
          ni_number: string | null
          organisation_id: string | null
          payer: string | null
          physical_health_history: string | null
          previous_address: string | null
          probation_details: string | null
          property_id: string | null
          risk_assessment_url: string | null
          risk_from_others: boolean | null
          secondary_income: string | null
          social_worker: string | null
          social_worker_num: string | null
          surname: string | null
          tenancy_agreement_url: string | null
          title: string | null
          updated_at: string | null
          work_address: string | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          allergies?: string | null
          approved_by?: string | null
          assigned_room?: string | null
          assigned_room_id?: string | null
          assigned_to?: string | null
          avatar_url?: string | null
          benefit_amount?: number | null
          benefit_frequency?: string | null
          benefit_letter_url?: string | null
          benefit_type?: string | null
          contact_no?: string | null
          contracted_hours?: number | null
          created_at?: string | null
          created_by?: string | null
          dob?: string | null
          email?: string | null
          employer_name?: string | null
          ethnic_group?: string | null
          ethnic_origin?: string | null
          first_name?: string | null
          forensic_background?: string | null
          gender?: string | null
          id?: string
          id_verification_url?: string | null
          interview_precautions?: string | null
          is_employed?: boolean | null
          is_smoker?: string | null
          job_title?: string | null
          medication_details?: string | null
          mental_health_history?: string | null
          nhs_number?: string | null
          ni_number?: string | null
          organisation_id?: string | null
          payer?: string | null
          physical_health_history?: string | null
          previous_address?: string | null
          probation_details?: string | null
          property_id?: string | null
          risk_assessment_url?: string | null
          risk_from_others?: boolean | null
          secondary_income?: string | null
          social_worker?: string | null
          social_worker_num?: string | null
          surname?: string | null
          tenancy_agreement_url?: string | null
          title?: string | null
          updated_at?: string | null
          work_address?: string | null
        }
        Update: {
          age?: number | null
          allergies?: string | null
          approved_by?: string | null
          assigned_room?: string | null
          assigned_room_id?: string | null
          assigned_to?: string | null
          avatar_url?: string | null
          benefit_amount?: number | null
          benefit_frequency?: string | null
          benefit_letter_url?: string | null
          benefit_type?: string | null
          contact_no?: string | null
          contracted_hours?: number | null
          created_at?: string | null
          created_by?: string | null
          dob?: string | null
          email?: string | null
          employer_name?: string | null
          ethnic_group?: string | null
          ethnic_origin?: string | null
          first_name?: string | null
          forensic_background?: string | null
          gender?: string | null
          id?: string
          id_verification_url?: string | null
          interview_precautions?: string | null
          is_employed?: boolean | null
          is_smoker?: string | null
          job_title?: string | null
          medication_details?: string | null
          mental_health_history?: string | null
          nhs_number?: string | null
          ni_number?: string | null
          organisation_id?: string | null
          payer?: string | null
          physical_health_history?: string | null
          previous_address?: string | null
          probation_details?: string | null
          property_id?: string | null
          risk_assessment_url?: string | null
          risk_from_others?: boolean | null
          secondary_income?: string | null
          social_worker?: string | null
          social_worker_num?: string | null
          surname?: string | null
          tenancy_agreement_url?: string | null
          title?: string | null
          updated_at?: string | null
          work_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_users_assigned_room_id_fkey"
            columns: ["assigned_room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_users_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_users_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          created_at: string
          id: string
          name: string
          organisation_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organisation_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organisation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_actions: {
        Row: {
          assignee_id: string
          awaiting_check_at: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          due_date: string | null
          id: string
          org_id: string
          seen_at: string | null
          title: string
          urgent: boolean
        }
        ComputedFields: never
        Insert: {
          assignee_id: string
          awaiting_check_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          org_id: string
          seen_at?: string | null
          title: string
          urgent?: boolean
        }
        Update: {
          assignee_id?: string
          awaiting_check_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          org_id?: string
          seen_at?: string | null
          title?: string
          urgent?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "staff_actions_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_actions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      support_logs: {
        Row: {
          created_at: string | null
          duration: string | null
          file_path: string | null
          file_paths: string[] | null
          file_url: string | null
          file_urls: string[] | null
          follow_up_date: string | null
          id: string
          is_completed: boolean | null
          notes: string | null
          organisation_id: string | null
          service_user_id: string | null
          service_user_name: string | null
          service_user_signature: string | null
          session_date: string | null
          session_mode: string | null
          session_time: string | null
          session_type: string | null
          support_worker_id: string | null
          support_worker_name: string | null
          support_worker_signature: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          duration?: string | null
          file_path?: string | null
          file_paths?: string[] | null
          file_url?: string | null
          file_urls?: string[] | null
          follow_up_date?: string | null
          id?: string
          is_completed?: boolean | null
          notes?: string | null
          organisation_id?: string | null
          service_user_id?: string | null
          service_user_name?: string | null
          service_user_signature?: string | null
          session_date?: string | null
          session_mode?: string | null
          session_time?: string | null
          session_type?: string | null
          support_worker_id?: string | null
          support_worker_name?: string | null
          support_worker_signature?: string | null
        }
        Update: {
          created_at?: string | null
          duration?: string | null
          file_path?: string | null
          file_paths?: string[] | null
          file_url?: string | null
          file_urls?: string[] | null
          follow_up_date?: string | null
          id?: string
          is_completed?: boolean | null
          notes?: string | null
          organisation_id?: string | null
          service_user_id?: string | null
          service_user_name?: string | null
          service_user_signature?: string | null
          session_date?: string | null
          session_mode?: string | null
          session_time?: string | null
          session_type?: string | null
          support_worker_id?: string | null
          support_worker_name?: string | null
          support_worker_signature?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_service_user"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_logs_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_logs_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      support_plan_versions: {
        Row: {
          file_url: string
          id: string
          next_review_date: string | null
          review_date: string
          uploaded_at: string
          uploaded_by: string
          what_changed: string
          young_person_id: string
        }
        ComputedFields: never
        Insert: {
          file_url: string
          id?: string
          next_review_date?: string | null
          review_date: string
          uploaded_at?: string
          uploaded_by?: string
          what_changed: string
          young_person_id: string
        }
        Update: {
          file_url?: string
          id?: string
          next_review_date?: string | null
          review_date?: string
          uploaded_at?: string
          uploaded_by?: string
          what_changed?: string
          young_person_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_plan_versions_young_person_id_fkey"
            columns: ["young_person_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      system_permissions: {
        Row: {
          id: number
          matrix: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          matrix: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          id?: never
          matrix?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          activity: Json | null
          assigned_to_id: string | null
          assigned_to_name: string
          attachments: Json | null
          comments: Json | null
          created_at: string
          created_by_id: string | null
          created_by_name: string
          description: string | null
          due_date: string
          due_time: string | null
          expected_outcome: string | null
          id: string
          organisation_id: string | null
          priority: string | null
          ref: string | null
          related_property: string | null
          related_service_user: string | null
          status: string | null
          task_seq: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity?: Json | null
          assigned_to_id?: string | null
          assigned_to_name: string
          attachments?: Json | null
          comments?: Json | null
          created_at?: string
          created_by_id?: string | null
          created_by_name: string
          description?: string | null
          due_date: string
          due_time?: string | null
          expected_outcome?: string | null
          id?: string
          organisation_id?: string | null
          priority?: string | null
          ref?: never
          related_property?: string | null
          related_service_user?: string | null
          status?: string | null
          task_seq?: never
          title: string
          updated_at?: string
        }
        Update: {
          activity?: Json | null
          assigned_to_id?: string | null
          assigned_to_name?: string
          attachments?: Json | null
          comments?: Json | null
          created_at?: string
          created_by_id?: string | null
          created_by_name?: string
          description?: string | null
          due_date?: string
          due_time?: string | null
          expected_outcome?: string | null
          id?: string
          organisation_id?: string | null
          priority?: string | null
          ref?: never
          related_property?: string | null
          related_service_user?: string | null
          status?: string | null
          task_seq?: never
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_id_fkey"
            columns: ["assigned_to_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      tile_visibility: {
        Row: {
          area: string
          created_at: string
          hidden_by: string | null
          role_key: string
          tile_key: string
        }
        ComputedFields: never
        Insert: {
          area: string
          created_at?: string
          hidden_by?: string | null
          role_key: string
          tile_key: string
        }
        Update: {
          area?: string
          created_at?: string
          hidden_by?: string | null
          role_key?: string
          tile_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "tile_visibility_role_key_fkey"
            columns: ["role_key"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "tile_visibility_role_key_fkey"
            columns: ["role_key"]
            isOneToOne: false
            referencedRelation: "unique_system_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_global_access: {
        Row: {
          granted_at: string
          granted_by: string | null
          is_active: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          granted_by?: string | null
          is_active?: boolean
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          is_active?: boolean
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          created_by: string | null
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_services: {
        Row: {
          created_at: string
          created_by: string | null
          service_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          service_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          service_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_services_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      service_user_onboarding_latest: {
        Row: {
          checklist_key: string | null
          covered_points: string[] | null
          created_at: string | null
          delivery_method: string | null
          event_type: string | null
          id: string | null
          notes: string | null
          occurred_at: string | null
          organisation_id: string | null
          service_user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "service_user_onboarding_evidence_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_user_onboarding_evidence_service_user_id_fkey"
            columns: ["service_user_id"]
            isOneToOne: false
            referencedRelation: "service_user_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      unique_system_roles: {
        Row: {
          id: string | null
          label: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          label?: string | null
        }
        Update: {
          id?: string | null
          label?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      all_property_names: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          organisation_id: string
          property_name: string
        }[]
      }
      assign_user_role: {
        Args: { target_role_id: string; target_user_id: string }
        Returns: undefined
      }
      audit_log_changed_fields: {
        Args: { new_row: Json; old_row: Json }
        Returns: Json
      }
      audit_request_header: { Args: { header_name: string }; Returns: string }
      create_organisation: {
        Args: {
          new_name: string
          new_parent_organisation_id?: string
          new_status?: string
        }
        Returns: {
          created_at: string | null
          created_by: string | null
          id: string
          name: string
          parent_organisation_id: string | null
          status: string | null
        }
        SetofOptions: {
          from: "*"
          to: "organisations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_organisation: {
        Args: { target_organisation_id: string }
        Returns: undefined
      }
      ensure_google_account: {
        Args: Record<PropertyKey, never>
        Returns: {
          assigned_role_matches: boolean
          avatar_url: string
          email: string
          full_name: string
          has_active_role: boolean
          id: string
          phone_number: string
          role_id: string
          role_is_active: boolean
          role_key: string
          role_name: string
          status: Database["public"]["Enums"]["user_status"]
        }[]
      }
      get_all_descendants: {
        Args: { root_id: string }
        Returns: {
          id: string
          storage_path: string
          type: string
        }[]
      }
      get_core_descendants: {
        Args: { root_id: string }
        Returns: {
          id: string
          storage_path: string
          type: string
        }[]
      }
      get_inbox_descendants: {
        Args: { root_id: string }
        Returns: {
          id: string
          storage_path: string
          type: string
        }[]
      }
      get_my_account_details: {
        Args: Record<PropertyKey, never>
        Returns: {
          assigned_role_matches: boolean
          avatar_url: string
          email: string
          full_name: string
          has_active_role: boolean
          id: string
          phone_number: string
          role_id: string
          role_is_active: boolean
          role_key: string
          role_name: string
          status: Database["public"]["Enums"]["user_status"]
        }[]
      }
      get_my_default_organisation_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_hidden_tiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          area: string
          tile_key: string
        }[]
      }
      get_my_navigation_pages: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          icon: string
          key: string
          name: string
          route: string
          sort_order: number
        }[]
      }
      get_my_organisation_context: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_global: boolean
          organisation_id: string
          organisation_name: string
          organisation_status: string
        }[]
      }
      get_my_permissions: {
        Args: Record<PropertyKey, never>
        Returns: {
          action: string
          permission_key: string
          resource: string
          route: string
        }[]
      }
      get_my_roles: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_active: boolean
          key: string
          name: string
        }[]
      }
      get_my_route_permissions: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      get_my_service_user_portal: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_organisation_admin_data: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_portal_email_for_username: {
        Args: { p_username: string }
        Returns: string
      }
      has_global_organisation_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_organisation_access: {
        Args: { target_organisation_id: string }
        Returns: boolean
      }
      has_permission: { Args: { permission_key: string }; Returns: boolean }
      is_active_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_service_limited: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_super_admin_for_user: {
        Args: { target_user_id: string }
        Returns: boolean
      }
      is_user_active_in_organisation: {
        Args: { target_organisation_id: string; target_user_id: string }
        Returns: boolean
      }
      link_my_portal_account_by_email: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      my_organisation_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      my_permissions: { Args: Record<PropertyKey, never>; Returns: string[] }
      my_service_property_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      my_service_resident_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      org_staff_names: {
        Args: { target_organisation_id: string }
        Returns: {
          email: string
          full_name: string
          id: string
          role: string
        }[]
      }
      property_in_my_services: {
        Args: { target_property_id: string }
        Returns: boolean
      }
      property_room_names: {
        Args: { target_property_id: string }
        Returns: {
          room_name: string
        }[]
      }
      record_audit_event: {
        Args: {
          p_action?: string
          p_device_info?: Json
          p_endpoint?: string
          p_event_type: string
          p_failure_reason?: string
          p_http_method?: string
          p_metadata?: Json
          p_reason?: string
          p_record_id?: string
          p_request_id?: string
          p_session_id?: string
          p_success?: boolean
          p_target_name?: string
          p_target_type?: string
        }
        Returns: number
      }
      remove_user_role: {
        Args: { target_role_id: string; target_user_id: string }
        Returns: undefined
      }
      resident_in_my_services: {
        Args: { target_resident_id: string }
        Returns: boolean
      }
      set_user_organisation_access: {
        Args: {
          make_global: boolean
          organisation_ids?: string[]
          target_user_id: string
        }
        Returns: Json
      }
      set_user_organisation_scope: {
        Args: {
          make_global: boolean
          organisation_ids?: string[]
          target_user_id: string
        }
        Returns: Json
      }
      set_user_services: {
        Args: { service_ids?: string[]; target_user_id: string }
        Returns: string[]
      }
      storage_object_in_my_services: {
        Args: { bucket: string; object_name: string }
        Returns: boolean
      }
      sync_profile_role: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      touch_my_portal_login: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      try_uuid: { Args: { value: string }; Returns: string }
      update_organisation: {
        Args: {
          new_name: string
          new_parent_organisation_id: string
          new_status: string
          target_organisation_id: string
        }
        Returns: {
          created_at: string | null
          created_by: string | null
          id: string
          name: string
          parent_organisation_id: string | null
          status: string | null
        }
        SetofOptions: {
          from: "*"
          to: "organisations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_user_profile: {
        Args: {
          new_avatar_url: string
          new_full_name: string
          new_phone_number: string
          new_status: Database["public"]["Enums"]["user_status"]
          target_role_id?: string
          target_user_id: string
        }
        Returns: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          phone_number: string | null
          role: string | null
          role_id: string
          status: Database["public"]["Enums"]["user_status"] | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      audit_frequency:
        | "One-Time"
        | "Weekly"
        | "Monthly"
        | "Quarterly"
        | "Annually"
      audit_status:
        | "Draft"
        | "In Progress"
        | "Review"
        | "Completed"
        | "Archived"
      audit_type: "internal" | "compliance" | "regulatory" | "external"
      document_type: "Policy" | "YP-Guide" | "KWS"
      finding_risk_rating: "Low" | "Medium" | "High" | "Critical"
      finding_status:
        | "Open"
        | "Assigned"
        | "In Progress"
        | "Awaiting Review"
        | "Closed"
      user_role:
        | "admin"
        | "support_worker"
        | "finance"
        | "hr"
        | "auditor"
        | "cys_admin"
        | "private_office"
        | "gch_auditor"
      user_status: "pending" | "active" | "inactive"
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
      audit_frequency: [
        "One-Time",
        "Weekly",
        "Monthly",
        "Quarterly",
        "Annually",
      ],
      audit_status: ["Draft", "In Progress", "Review", "Completed", "Archived"],
      audit_type: ["internal", "compliance", "regulatory", "external"],
      document_type: ["Policy", "YP-Guide", "KWS"],
      finding_risk_rating: ["Low", "Medium", "High", "Critical"],
      finding_status: [
        "Open",
        "Assigned",
        "In Progress",
        "Awaiting Review",
        "Closed",
      ],
      user_role: [
        "admin",
        "support_worker",
        "finance",
        "hr",
        "auditor",
        "cys_admin",
        "private_office",
        "gch_auditor",
      ],
      user_status: ["pending", "active", "inactive"],
    },
  },
} as const
