// "use client";

// import React from "react";
// import { Card } from "@/components/ui/card";
// import { Progress } from "@/components/ui/progress";
// import { Badge } from "@/components/ui/badge";
// import StatusBadge from "@/components/StatusBadge";
// import { motion } from "framer-motion";
// import { AlertTriangle, Clock, Building2 } from "lucide-react";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import PageBanner from "@/components/dashboard/PageBanner";

// const overallScore = 87;
// const sections = [
//   { name: "DBS Checks", score: 94, total: 86, compliant: 81, expiring: 3, nonCompliant: 2 },
//   { name: "Right to Work", score: 98, total: 86, compliant: 84, expiring: 1, nonCompliant: 1 },
//   { name: "Safeguarding Training", score: 91, total: 86, compliant: 78, expiring: 5, nonCompliant: 3 },
//   { name: "Mandatory Training", score: 87, total: 86, compliant: 75, expiring: 6, nonCompliant: 5 },
//   { name: "Property Certificates", score: 82, total: 24, compliant: 20, expiring: 2, nonCompliant: 2 },
//   { name: "Fire Safety", score: 79, total: 24, compliant: 19, expiring: 3, nonCompliant: 2 },
// ];

// const expiringItems = [
//   { entity: "James Okonkwo", type: "DBS Check", expires: "2026-04-12", days: 40 },
//   { entity: "7 Elm Road", type: "Gas Safety Certificate", expires: "2026-03-28", days: 25 },
//   { entity: "Priya Sharma", type: "Right to Work", expires: "2026-04-05", days: 33 },
//   { entity: "12 Oak Lane", type: "Fire Risk Assessment", expires: "2026-03-20", days: 17 },
//   { entity: "Maria Garcia", type: "Safeguarding L3", expires: "2026-04-18", days: 46 },
//   { entity: "45 Cedar Avenue", type: "EPC Certificate", expires: "2026-03-15", days: 12 },
// ];

// const riskProperties = [
//   { name: "7 Elm Road", issues: 3, score: 62, items: ["Gas cert expiring", "Fire risk overdue", "Maintenance backlog"] },
//   { name: "45 Cedar Avenue", issues: 2, score: 71, items: ["EPC expiring", "Legionella test overdue"] },
//   { name: "3 Birch Close", issues: 2, score: 74, items: ["PAT testing due", "Insurance renewal"] },
// ];

// const container = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
// const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

// const CompliancePage = () => (
//   <div className="w-full px-2 py-3 xs:px-4 sm:px-6 md:py-6 overflow-hidden">
//     <PageBanner title="Compliance" subtitle="Monitor regulatory compliance across operations" category="compliance" />
    
//     <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 mt-4">
//       <motion.div variants={item} className="px-1">
//         <h1 className="text-xl font-bold tracking-tight text-foreground break-words">Compliance Center</h1>
//         <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">Organisation-wide compliance monitoring and risk tracking</p>
//       </motion.div>

//       {/* Overall Score Card */}
//       <motion.div variants={item}>
//         <Card className="p-3 xs:p-4 sm:p-6 shadow-card">
//           <div className="flex flex-col lg:flex-row lg:items-center gap-4 sm:gap-6">
//             <div className="flex items-center gap-3 xs:gap-4">
//               {/* Dynamic size container handles 300px viewports seamlessly */}
//               <div className={`flex h-12 w-12 xs:h-16 xs:w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full border-[3px] sm:border-4 ${overallScore >= 80 ? "border-primary" : overallScore >= 60 ? "border-warning" : "border-destructive"}`}>
//                 <span className="text-sm xs:text-base sm:text-2xl font-bold text-foreground">{overallScore}%</span>
//               </div>
//               <div className="min-w-0">
//                 <h3 className="text-sm xs:text-base sm:text-lg font-semibold text-foreground leading-snug break-words">Overall Compliance Score</h3>
//                 <p className="text-[11px] xs:text-xs sm:text-sm text-muted-foreground leading-normal">Across all environments</p>
//               </div>
//             </div>
            
//             {/* Stat rows layout transformation below 400px viewports */}
//             <div className="flex-1 grid grid-cols-1 xs:grid-cols-3 gap-2 sm:gap-4 border-t pt-3 lg:border-t-0 lg:pt-0 border-border">
//               <div className="flex xs:flex-col items-center justify-between xs:justify-center text-center px-3 py-2 xs:p-2 rounded-lg bg-accent/20 xs:bg-transparent">
//                 <p className="text-[11px] xs:text-xs text-muted-foreground xs:order-2">Compliant Items</p>
//                 <p className="text-base xs:text-xl sm:text-2xl font-bold text-primary xs:order-1">342</p>
//               </div>
//               <div className="flex xs:flex-col items-center justify-between xs:justify-center text-center px-3 py-2 xs:p-2 rounded-lg bg-accent/20 xs:bg-transparent">
//                 <p className="text-[11px] xs:text-xs text-muted-foreground xs:order-2">Expiring Soon</p>
//                 <p className="text-base xs:text-xl sm:text-2xl font-bold text-warning xs:order-1">20</p>
//               </div>
//               <div className="flex xs:flex-col items-center justify-between xs:justify-center text-center px-3 py-2 xs:p-2 rounded-lg bg-accent/20 xs:bg-transparent">
//                 <p className="text-[11px] xs:text-xs text-muted-foreground xs:order-2">Non-Compliant</p>
//                 <p className="text-base xs:text-xl sm:text-2xl font-bold text-destructive xs:order-1">15</p>
//               </div>
//             </div>
//           </div>
//         </Card>
//       </motion.div>

//       {/* Tabs Container */}
//       <motion.div variants={item} className="w-full">
//         <Tabs defaultValue="overview" className="space-y-4">
//           {/* Wraps tabs neatly or supports swiping depending on exact styling setup */}
//           <div className="w-full overflow-x-auto pb-1 -mx-2 px-2 xs:mx-0 xs:px-0">
//             <TabsList className="inline-flex w-max xs:w-full justify-start xs:justify-between p-1 bg-muted/50 rounded-lg">
//               <TabsTrigger value="overview" className="px-2.5 py-1.5 text-xs xs:text-sm font-medium">Overview</TabsTrigger>
//               <TabsTrigger value="expiring" className="px-2.5 py-1.5 text-xs xs:text-sm font-medium">Expiring</TabsTrigger>
//               <TabsTrigger value="risk" className="px-2.5 py-1.5 text-xs xs:text-sm font-medium">At Risk</TabsTrigger>
//             </TabsList>
//           </div>

//           <TabsContent value="overview" className="outline-none">
//             <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
//               {sections.map((s) => (
//                 <Card key={s.name} className="p-3.5 xs:p-5 shadow-card hover:shadow-card-hover transition-shadow">
//                   <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 mb-3">
//                     <h4 className="font-semibold text-xs xs:text-sm sm:text-base text-foreground break-words leading-tight">{s.name}</h4>
//                     <div className="self-start xs:self-auto shrink-0">
//                       <StatusBadge status={s.score >= 90 ? "Compliant" : s.score >= 70 ? "Expiring" : "Non-Compliant"} />
//                     </div>
//                   </div>
//                   <div className="mb-3">
//                     <Progress value={s.score} className="h-1.5" />
//                   </div>
//                   <div className="flex flex-col gap-1 text-[11px] sm:text-xs text-muted-foreground pt-0.5 border-t border-border/40 xs:border-0 xs:pt-0 xs:flex-row xs:justify-between">
//                     <span className="text-primary font-medium">✓ {s.compliant} active</span>
//                     <span className="text-warning font-medium">⚠ {s.expiring} warning</span>
//                     <span className="text-destructive font-medium">✗ {s.nonCompliant} issues</span>
//                   </div>
//                 </Card>
//               ))}
//             </div>
//           </TabsContent>

//           <TabsContent value="expiring" className="outline-none">
//             <Card className="shadow-card p-3 xs:p-6">
//               <div className="space-y-2.5">
//                 {expiringItems.map((e, i) => (
//                   <div key={i} className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 rounded-lg border border-border p-3 hover:bg-accent/30 transition-colors">
//                     <div className="flex items-start gap-2.5 min-w-0">
//                       <Clock className={`h-4 w-4 shrink-0 mt-0.5 ${e.days <= 20 ? "text-destructive" : "text-warning"}`} />
//                       <div className="min-w-0">
//                         <p className="font-medium text-xs xs:text-sm sm:text-base text-foreground truncate">{e.entity}</p>
//                         <p className="text-[11px] xs:text-xs text-muted-foreground truncate">{e.type} • {e.expires}</p>
//                       </div>
//                     </div>
//                     <div className="self-start xs:self-center pl-6 xs:pl-0 shrink-0">
//                       <Badge variant={e.days <= 20 ? "destructive" : "secondary"} className="text-[10px] xs:text-xs px-2 py-0.5 whitespace-nowrap">
//                         {e.days} days left
//                       </Badge>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </Card>
//           </TabsContent>

//           <TabsContent value="risk" className="outline-none">
//             <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
//               {riskProperties.map((p) => (
//                 <Card key={p.name} className="p-3.5 xs:p-5 shadow-card">
//                   <div className="flex items-center justify-between gap-2 mb-2.5">
//                     <div className="flex items-center gap-2 min-w-0">
//                       <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
//                       <h4 className="font-semibold text-xs xs:text-sm sm:text-base text-foreground truncate">{p.name}</h4>
//                     </div>
//                     <span className={`text-xs xs:text-sm font-bold shrink-0 ${p.score >= 70 ? "text-warning" : "text-destructive"}`}>{p.score}%</span>
//                   </div>
//                   <Progress value={p.score} className="h-1.5 mb-3" />
//                   <ul className="space-y-1.5 pt-1">
//                     {p.items.map((item, i) => (
//                       <li key={i} className="flex items-start gap-2 text-[11px] xs:text-xs sm:text-sm text-muted-foreground">
//                         <AlertTriangle className="h-3 w-3 text-warning shrink-0 mt-0.5" />
//                         <span className="truncate">{item}</span>
//                       </li>
//                     ))}
//                   </ul>
//                 </Card>
//               ))}
//             </div>
//           </TabsContent>
//         </Tabs>
//       </motion.div>
//     </motion.div>
//   </div>
// );

// export default CompliancePage;


"use client";

import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageBanner from "@/components/dashboard/PageBanner";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AlertTriangle, 
  Clock, 
  Folder, 
  ChevronRight, 
  ChevronLeft, 
  FileText, 
  Star, 
  Loader2,
  Image as ImageIcon
} from "lucide-react";
import { supabase } from "@/lib/supabase"; 
import { toast } from "sonner";

// Core certificate configuration matching your exact upload criteria
const CERT_CONFIG = {
  "EPC": { starred: false },
  "EICR": { starred: true },
  "Emergency lights certificate": { starred: false },
  "Fire alarms certificate": { starred: false },
  "Gas Safety": { starred: true },
  "PAT": { starred: false },
  "FRA": { starred: true },
  "Asbestos Survey": { starred: false },
  "Legionella Risk Assessment": { starred: false }
};

const container = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

const CompliancePage = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Navigation drill-down states for Overview tab
  const [currentFolder, setCurrentFolder] = useState(null); 
  const [selectedProperty, setSelectedProperty] = useState(null); 

  useEffect(() => {
    fetchComplianceData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Keeps the mount-only layout intact cleanly

  const fetchComplianceData = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from("properties")
        .select(`
          *,
          property_certificates (
            id,
            certificate_type,
            expiry_date,
            document_url
          )
        `);

      if (error) throw error;
      setProperties(data || []);
    } catch (err) {
      console.error("Error pulling compliance state:", err);
      toast.error("Failed to load live compliance records");
    } finally {
      setLoading(false); // Cleaned up state switch safety logic
    }
  };

  const getDaysLeft = (expiryDateString) => {
    if (!expiryDateString) return 0;
    const itemDate = new Date(expiryDateString);
    const today = new Date();
    const timeDiff = itemDate.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  const getCertStatus = (daysLeft) => {
    if (daysLeft < 0) return "non-compliant";
    if (daysLeft <= 60) return "expiring"; 
    return "compliant";
  };

  // Helper to fetch valid asset images securely if stored in Supabase storage
  const getPropertyImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    
    // Safety check: ensure your storage bucket is public and named exactly 'property-images'
    const { data } = supabase.storage.from("property-documents").getPublicUrl(path);
    return data?.publicUrl || null;
  };

  // Calculate live database metrics aggregation
  let totalCompliant = 0;
  let totalExpiring = 0;
  let totalIssues = 0;
  let totalCertCount = 0;

  properties.forEach(p => {
    const certs = p.property_certificates || [];
    
    certs.forEach(c => {
      totalCertCount++;
      const days = getDaysLeft(c.expiry_date);
      const status = getCertStatus(days);
      if (status === "compliant") totalCompliant++;
      else if (status === "expiring") totalExpiring++;
      else totalIssues++;
    });

    Object.keys(CERT_CONFIG).forEach(certTypeName => {
      const match = certs.find(c => c.certificate_type?.toLowerCase().trim() === certTypeName.toLowerCase().trim());
      if (!match) {
        totalCertCount++;
        totalIssues++; 
      }
    });
  });

  const liveOverallScore = totalCertCount > 0 
    ? Math.round((totalCompliant / totalCertCount) * 100) 
    : 100;

  const liveExpiringItems = [];
  const liveAtRiskProperties = [];

  properties.forEach(p => {
    const certs = p.property_certificates || [];
    let localIssuesList = [];
    let matchedTrackCount = 0;

    certs.forEach(c => {
      const days = getDaysLeft(c.expiry_date);
      const status = getCertStatus(days);
      
      if (status === "expiring" || status === "non-compliant") {
        liveExpiringItems.push({
          entity: p.property_name,
          type: c.certificate_type,
          expires: c.expiry_date,
          days: days
        });

        if (status === "non-compliant") {
          localIssuesList.push(`${c.certificate_type} overdue`);
        } else {
          localIssuesList.push(`${c.certificate_type} expiring within 2 months`);
        }
      }
      if (status === "compliant") matchedTrackCount++;
    });

    Object.keys(CERT_CONFIG).forEach(certTypeName => {
      const hasTrack = certs.some(c => c.certificate_type?.toLowerCase().trim() === certTypeName.toLowerCase().trim());
      if (!hasTrack) {
        localIssuesList.push(`Missing document: ${certTypeName}`);
      }
    });

    const propertyScoreWeight = Object.keys(CERT_CONFIG).length > 0
      ? Math.round((matchedTrackCount / Object.keys(CERT_CONFIG).length) * 100)
      : 100;

    if (localIssuesList.length > 0) {
      liveAtRiskProperties.push({
        name: p.property_name,
        image: getPropertyImageUrl(p.image_url),
        score: propertyScoreWeight,
        items: localIssuesList
      });
    }
  });

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium">Querying active compliance tables...</p>
      </div>
    );
  }

  return (
    <div className="w-full px-2 py-3 xs:px-4 sm:px-6 md:py-6 overflow-hidden">
      <PageBanner title="Compliance" subtitle="Monitor regulatory compliance across operations" category="compliance" />
      
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 mt-4">
        <motion.div variants={item} className="px-1">
          <h1 className="text-xl font-bold tracking-tight text-foreground wrap-break-word">Compliance Center</h1>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">Organisation-wide compliance monitoring and risk tracking</p>
        </motion.div>

        {/* Dynamic Aggregated Metrics Section */}
        <motion.div variants={item}>
          <Card className="p-3 xs:p-4 sm:p-6 shadow-card">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-3 xs:gap-4">
                <div className={`flex h-12 w-12 xs:h-16 xs:w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full border-[3px] sm:border-4 ${liveOverallScore >= 80 ? "border-primary" : liveOverallScore >= 60 ? "border-warning" : "border-destructive"}`}>
                  <span className="text-sm xs:text-base sm:text-2xl font-bold text-foreground">{liveOverallScore}%</span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm xs:text-base sm:text-lg font-semibold text-foreground leading-snug wrap-break-word">Overall Compliance Score</h3>
                  <p className="text-[11px] xs:text-xs sm:text-sm text-muted-foreground leading-normal">Across all connected properties</p>
                </div>
              </div>
              
              <div className="flex-1 grid grid-cols-1 xs:grid-cols-3 gap-2 sm:gap-4 border-t pt-3 lg:border-t-0 lg:pt-0 border-border">
                <div className="flex xs:flex-col items-center justify-between xs:justify-center text-center px-3 py-2 xs:p-2 rounded-lg bg-accent/20 xs:bg-transparent">
                  <p className="text-[11px] xs:text-xs text-muted-foreground xs:order-2">Compliant Items</p>
                  <p className="text-base xs:text-xl sm:text-2xl font-bold text-primary xs:order-1">{totalCompliant}</p>
                </div>
                <div className="flex xs:flex-col items-center justify-between xs:justify-center text-center px-3 py-2 xs:p-2 rounded-lg bg-accent/20 xs:bg-transparent">
                  <p className="text-[11px] xs:text-xs text-muted-foreground xs:order-2">Expiring (2 Months)</p>
                  <p className="text-base xs:text-xl sm:text-2xl font-bold text-warning xs:order-1">{totalExpiring}</p>
                </div>
                <div className="flex xs:flex-col items-center justify-between xs:justify-center text-center px-3 py-2 xs:p-2 rounded-lg bg-accent/20 xs:bg-transparent">
                  <p className="text-[11px] xs:text-xs text-muted-foreground xs:order-2">Action Required</p>
                  <p className="text-base xs:text-xl sm:text-2xl font-bold text-destructive xs:order-1">{totalIssues}</p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Tab Selection Blocks */}
        <motion.div variants={item} className="w-full">
          <Tabs defaultValue="overview" className="space-y-4">
            <div className="w-full overflow-x-auto pb-1 -mx-2 px-2 xs:mx-0 xs:px-0">
              <TabsList className="inline-flex w-max xs:w-full justify-start xs:justify-between p-1 bg-muted/50 rounded-lg">
                <TabsTrigger value="overview" className="px-2.5 py-1.5 text-xs xs:text-sm font-medium">Overview</TabsTrigger>
                <TabsTrigger value="expiring" className="px-2.5 py-1.5 text-xs xs:text-sm font-medium">Expiring</TabsTrigger>
                <TabsTrigger value="risk" className="px-2.5 py-1.5 text-xs xs:text-sm font-medium">At Risk</TabsTrigger>
              </TabsList>
            </div>

            {/* Overview Content Area */}
            <TabsContent value="overview" className="outline-none">
              <AnimatePresence mode="wait">
                
                {/* Level 1: Root Folder Menu View */}
                {!currentFolder && (
                  <motion.div key="root-folder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                    <Card 
                      onClick={() => setCurrentFolder("property_certs")}
                      className="p-4 flex items-center justify-between cursor-pointer hover:bg-accent/40 hover:shadow-card-hover transition-all border border-border group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 bg-primary/10 rounded-lg text-primary shrink-0 group-hover:scale-105 transition-transform">
                          <Folder className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-sm xs:text-base text-foreground truncate">Property Certificates</h4>
                          <p className="text-xs text-muted-foreground">{properties.length} active locations</p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </Card>
                  </motion.div>
                )}

                {/* Level 2: Inside Property Certificates Directory */}
                {currentFolder === "property_certs" && !selectedProperty && (
                  <motion.div key="property-list" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-3">
                    <button 
                      onClick={() => setCurrentFolder(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors mb-1"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Back to Folders
                    </button>
                    
                    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                      {properties.map((p) => {
                        const localCerts = p.property_certificates || [];
                        const issueCount = localCerts.filter(c => getCertStatus(getDaysLeft(c.expiry_date)) === "non-compliant").length;
                        
                        // FIX: Resolved image URL using your helper method right here!
                        const propImg = getPropertyImageUrl(p.image_url);

                        return (
                          <Card 
                            key={p.id} 
                            onClick={() => setSelectedProperty(p)}
                            className="overflow-hidden cursor-pointer hover:shadow-card-hover hover:bg-accent/10 transition-all min-w-0 flex flex-col justify-between border border-border"
                          >
                            <div>
                              <div className="w-full h-36 bg-muted relative flex items-center justify-center overflow-hidden border-b border-border">
                                {propImg ? (
                                  <img 
                                    src={propImg} 
                                    alt={p.property_name} 
                                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                  />
                                ) : (
                                  <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                                    <ImageIcon className="h-8 w-8 stroke-[1.5]" />
                                    <span className="text-[10px] uppercase font-semibold tracking-wider">No Image Provided</span>
                                  </div>
                                )}
                              </div>

                              <div className="p-3.5 xs:p-4">
                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                  <h4 className="font-bold text-sm xs:text-base text-foreground truncate">{p.property_name}</h4>
                                  <Badge variant={issueCount > 0 ? "destructive" : "secondary"} className="text-[10px] whitespace-nowrap shrink-0">
                                    {localCerts.length} files
                                  </Badge>
                                </div>
                                <p className="text-[11px] xs:text-xs text-muted-foreground truncate">{p.address}, {p.city}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between gap-2 mx-4 pb-3 pt-2 border-t border-border/60 text-[11px] text-muted-foreground">
                              <span className="truncate">Manager: {p.manager || "Unassigned"}</span>
                              {issueCount > 0 && (
                                <span className="text-destructive font-semibold shrink-0 flex items-center gap-0.5">
                                  <AlertTriangle className="h-3 w-3" /> {issueCount} alerts
                                </span>
                              )}
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Level 3: Individual Specific Property Certificates View */}
                {currentFolder === "property_certs" && selectedProperty && (
                  <motion.div key="individual-property-certs" initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -15 }} className="space-y-4">
                    <button 
                      onClick={() => setSelectedProperty(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Back to Properties
                    </button>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
                      <div className="min-w-0">
                        <h3 className="text-base xs:text-lg font-bold text-foreground">
                          {selectedProperty.property_name}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{selectedProperty.address}, {selectedProperty.postcode}</p>
                      </div>
                      {selectedProperty.image_url && (
                        <div className="h-14 w-24 rounded-md overflow-hidden border border-border shrink-0 hidden sm:block">
                          {/* FIX: Re-resolved down to signed public URLs here as well */}
                          <img src={getPropertyImageUrl(selectedProperty.image_url)} alt="" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="grid gap-2.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                      {Object.keys(CERT_CONFIG).map((certTypeName) => {
                        const activeCertRecord = selectedProperty.property_certificates?.find(
                          c => c.certificate_type?.toLowerCase().trim() === certTypeName.toLowerCase().trim()
                        );
                        
                        const isStarred = CERT_CONFIG[certTypeName].starred;
                        const daysLeft = activeCertRecord ? getDaysLeft(activeCertRecord.expiry_date) : null;
                        const status = activeCertRecord ? getCertStatus(daysLeft) : "missing";

                        return (
                          <Card key={certTypeName} className="p-3 flex flex-col justify-between items-stretch gap-3 border border-border/80 relative">
                            <div className="flex items-start justify-between gap-3 min-w-0">
                              <div className="flex items-start gap-2 min-w-0">
                                <FileText className={`h-4 w-4 mt-0.5 shrink-0 ${status === "missing" ? "text-muted-foreground/50" : "text-primary"}`} />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <h5 className="font-semibold text-xs xs:text-sm text-foreground leading-snug wrap-break-word">{certTypeName}</h5>
                                    {isStarred && <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" title="High Priority Requirement" />}
                                  </div>
                                  
                                  {activeCertRecord ? (
                                    <p className="text-[11px] text-muted-foreground mt-0.5">Expires: {activeCertRecord.expiry_date}</p>
                                  ) : (
                                    <p className="text-[11px] text-destructive/80 font-medium mt-0.5">No active file track found</p>
                                  )}
                                </div>
                              </div>
                              
                              <div className="shrink-0">
                                {status === "compliant" && <Badge className="bg-primary/10 text-primary hover:bg-primary/10 text-[10px] px-1.5 py-0">Active</Badge>}
                                {status === "expiring" && <Badge className="bg-warning/10 text-warning hover:bg-warning/10 text-[10px] px-1.5 py-0">Expiring</Badge>}
                                {status === "non-compliant" && <Badge variant="destructive" className="text-[10px] px-1.5 py-0">Overdue</Badge>}
                                {status === "missing" && <Badge variant="outline" className="text-muted-foreground border-dashed text-[10px] px-1.5 py-0">Required</Badge>}
                              </div>
                            </div>

                            {activeCertRecord && (
                              <div className="mt-1 pt-2 border-t border-border/40 flex items-center justify-between text-[11px]">
                                <span className={daysLeft < 0 ? "text-destructive font-bold" : daysLeft <= 60 ? "text-warning font-medium" : "text-muted-foreground"}>
                                  {daysLeft < 0 ? `Overdue by ${Math.abs(daysLeft)} days` : `${daysLeft} days remaining`}
                                </span>
                                {activeCertRecord.document_url && (
                                  <a 
                                    href={`${supabase.storage.from("property-documents").getPublicUrl(activeCertRecord.document_url).data.publicUrl}`}
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="text-primary hover:underline font-medium shrink-0"
                                  >
                                    View File
                                  </a>
                                )}
                              </div>
                            )}
                          </Card>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </TabsContent>

            {/* Expiring Tracking Tab */}
            <TabsContent value="expiring" className="outline-none">
              <Card className="shadow-card p-3 xs:p-6">
                <div className="space-y-2.5">
                  {liveExpiringItems.length === 0 ? (
                    <p className="text-xs sm:text-sm text-muted-foreground text-center py-4">No documents are expiring inside the 2-month threshold window.</p>
                  ) : (
                    liveExpiringItems.map((e, i) => (
                      <div key={i} className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 rounded-lg border border-border p-3 hover:bg-accent/30 transition-colors">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Clock className={`h-4 w-4 shrink-0 mt-0.5 ${e.days <= 0 ? "text-destructive" : "text-warning"}`} />
                          <div className="min-w-0">
                            <p className="font-semibold text-xs xs:text-sm sm:text-base text-foreground truncate">{e.entity}</p>
                            <p className="text-[11px] xs:text-xs text-muted-foreground truncate">{e.type} • Expires: {e.expires}</p>
                          </div>
                        </div>
                        <div className="self-start xs:self-center pl-6 xs:pl-0 shrink-0">
                          <Badge variant={e.days <= 0 ? "destructive" : "secondary"} className="text-[10px] xs:text-xs px-2 py-0.5 whitespace-nowrap">
                            {e.days < 0 ? `Overdue ${Math.abs(e.days)}d` : `${e.days} days left`}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* Risk Properties Monitoring Tab */}
            <TabsContent value="risk" className="outline-none">
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {liveAtRiskProperties.length === 0 ? (
                  <div className="col-span-full p-6 text-center text-xs sm:text-sm text-muted-foreground border rounded-lg">
                    All managed operational properties maintain safe compliant metrics thresholds.
                  </div>
                ) : (
                  liveAtRiskProperties.map((p) => {
                    return (
                      <Card key={p.name} className="overflow-hidden shadow-card border border-border flex flex-col justify-between">
                        <div>
                          <div className="w-full h-28 bg-muted relative flex items-center justify-center overflow-hidden border-b border-border">
                            {p.image ? (
                              <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                                <ImageIcon className="h-6 w-6 text-muted-foreground/40" />
                              </div>
                            )}
                            <div className="absolute top-2 right-2 bg-background/90 backdrop-blur px-2 py-0.5 rounded text-xs font-bold shadow-sm">
                              <span className={p.score >= 70 ? "text-warning" : "text-destructive"}>{p.score}% score</span>
                            </div>
                          </div>

                          <div className="p-4">
                            <h4 className="font-bold text-sm xs:text-base text-foreground truncate mb-2">{p.name}</h4>
                            <Progress value={p.score} className="h-1.5 mb-3" />
                            
                            <ul className="space-y-2 pt-1 border-t border-border/40">
                              {p.items.map((itemStr, i) => {
                                const isMissing = itemStr.startsWith("Missing");
                                return (
                                  <li key={i} className="flex items-start gap-2 text-[11px] xs:text-xs text-muted-foreground leading-tight">
                                    <AlertTriangle className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${isMissing ? "text-destructive" : "text-warning"}`} />
                                    <span className="wrap-break-word font-medium">{itemStr}</span>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default CompliancePage;