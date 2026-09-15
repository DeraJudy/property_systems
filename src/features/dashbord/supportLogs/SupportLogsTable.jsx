"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Folder, ChevronLeft, UserCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import PageBanner from "@/components/dashboard/PageBanner";
import Navbar from "@/components/Navbar";

export default function SupportLogs() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [serviceUsers, setServiceUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  async function fetchProperties() {
    setLoading(true);
    const { data, error } = await supabase
      .from("properties")
      .select("property_name, id");

    if (error) console.error("Error fetching properties:", error);
    else setProperties(data);
    setLoading(false);
  }

  async function handlePropertyClick(propertyId, propertyName) {
    setSelectedProperty(propertyName);
    setLoading(true);

    const { data, error } = await supabase
      .from("service_user_intake")
      .select("*")
      .eq("property_id", propertyId);

    if (error) console.error("Error fetching service users:", error);
    else setServiceUsers(data);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#FFFDD0] text-black font-sans">
      <Navbar />
      <div className="max-w-6xl p-8 mx-auto">
        <PageBanner
          title="Support Logs"
          subtitle="Manage resident support logs"
          category="people"
        />

        <AnimatePresence mode="wait">
          {!selectedProperty ? (
            /* PROPERTY FOLDERS */
            <motion.div
              key="properties"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mt-12"
            >
              {properties.map((prop) => (
                <button
                  key={prop.id}
                  onClick={() => handlePropertyClick(prop.id, prop.property_name)}
                  className="group flex flex-col items-center gap-3 transition-transform hover:scale-105"
                >
                  <Folder
                    size={100}
                    className="text-black fill-black filter drop-shadow-md transition-all group-hover:opacity-80"
                    strokeWidth={1.5}
                  />
                  <span
                    className="text-center font-bold text-sm tracking-tight uppercase 
                  wrap-break-word max-w-30"
                  >
                    {prop.property_name}
                  </span>
                </button>
              ))}
            </motion.div>
          ) : (
            /* SERVICE USER FOLDERS */
            <motion.div
              key="users"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 mt-8"
            >
              <div className="flex justify-between items-end border-b-2 border-black pb-4">
                <div>
                  <button
                    onClick={() => setSelectedProperty(null)}
                    className="flex items-center gap-2 font-bold uppercase text-[10px] tracking-widest mb-2 hover:bg-black hover:text-[#FFFDD0] px-2 transition-colors"
                  >
                    <ChevronLeft size={14} /> Back to Properties
                  </button>
                  <h2 className="text-3xl font-black uppercase tracking-tighter">
                    {selectedProperty}
                  </h2>
                </div>
                <p className="font-bold text-xs uppercase opacity-60">
                  {serviceUsers.length} Files Found
                </p>
              </div>

              {loading ? (
                <div className="py-20 text-center font-black uppercase tracking-widest animate-pulse">
                  Accessing Files...
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                  {serviceUsers.length > 0 ? (
                    serviceUsers.map((user) => (
                      <button
                        key={user.id}
                        onClick={() =>
                          (window.location.href = `/support-logs/${user.id}`)
                        }
                        className="group flex flex-col items-center gap-3 transition-transform hover:scale-105 relative"
                      >
                        <div className="relative">
                          <Folder
                            size={100}
                            className="text-black fill-black group-hover:text-black group-hover:fill-black transition-all filter drop-shadow-md"
                            strokeWidth={2}
                          />
                        </div>
                        <div className="text-center">
                          <p className="font-bold text-sm  leading-tight tracking-tight px-2">
                            {user.service_user_name}
                          </p>
                          <span className="text-[8px] font-black bg-black text-[#FFFDD0] px-1 mt-1 inline-block uppercase">
                            {user.status}
                          </span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="col-span-full border-4 border-dashed border-black/10 py-20 text-center font-black uppercase text-black/20">
                      Empty Directory
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
