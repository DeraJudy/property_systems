"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

const OrganisationContext = createContext({
  organisations: [],
  currentOrganisation: null,
  isGlobal: false,
  loading: true,
  refreshOrganisations: async () => {},
});

export function OrganisationProvider({ children }) {
  const [organisations, setOrganisations] = useState([]);
  const [isGlobal, setIsGlobal] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadOrganisations() {
    setLoading(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;

      if (!user) {
        setOrganisations([]);
        setIsGlobal(false);
        return;
      }

      // Use the security-definer RPC so organisation context is resolved
      // server-side without exposing cross-tenant rows to the browser.
      const { data, error } = await supabase.rpc(
        "get_my_organisation_context",
      );
      if (error) throw error;

      const rows = Array.isArray(data) ? data : data ? [data] : [];
      const global = rows.some((row) => row.is_global === true);
      setIsGlobal(global);
      setOrganisations(
        rows
          .map((row) => ({
            id: row.organisation_id,
            name: row.organisation_name,
            status: row.organisation_status,
          }))
          .filter((organisation) => organisation.id),
      );
    } catch (error) {
      console.error("Error loading organisation context:", error);
      setOrganisations([]);
      setIsGlobal(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrganisations();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setTimeout(() => void loadOrganisations(), 0);
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  const currentOrganisation = useMemo(() => {
    if (isGlobal) return null;
    return organisations.length === 1 ? organisations[0] : null;
  }, [isGlobal, organisations]);

  return (
    <OrganisationContext.Provider
      value={{
        organisations,
        currentOrganisation,
        isGlobal,
        loading,
        refreshOrganisations: loadOrganisations,
      }}
    >
      {children}
    </OrganisationContext.Provider>
  );
}

export function useOrganisation() {
  return useContext(OrganisationContext);
}
