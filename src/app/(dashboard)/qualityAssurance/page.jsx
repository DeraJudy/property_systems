"use client";

import React from 'react'
import { useState, useEffect } from "react";
import PageBanner from "@/components/dashboard/PageBanner";


const page = () => {
  return (
    <div>
        <PageBanner title="Quality Assurance" subtitle="Ensure Standards Compliance" category="quality" />
    </div>
  )
}

export default page