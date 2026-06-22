// 'use client';

// import React, { useState } from 'react';

// export default function RegwellPrototype() {
//   // --- Static/Initial Mock Data ---
//   const initialTeam = ["Omar Mahmood", "Megan", "Adnan", "Jamie"];
  
//   const initialAbout = [
//     ["A bit about me", "I'm Reaper. I'm 19 and I've got my own flat in Peterborough. I'm starting to feel more settled and getting out a bit more than I used to."],
//     ["What I like", "The Rift shop, getting out for a walk, a fresh haircut. I like calm company and people who don't rush me."],
//     ["What helps me when things are hard", "Small steps, not too much at once. Someone calm checking in. Getting outside lifts my mood."],
//     ["People who matter to me", "Omar, my keyworker, and the staff who support me. My PA, Cheryl."],
//     ["What I'm working towards", "Keeping a routine, looking after myself, saving a bit each month, and feeling ready to move on when the time's right."]
//   ];

//   const initialLogs = [
//     { date: "20 Jun 2026", time: "09:15", worker: "Omar Mahmood", note: "Prompted Reaper with morning self-care and breakfast; encouraged him out for a short walk. Calm and cooperative throughout.", plan: "Routine & self-care", att: ["walk_checkin.jpg"] },
//     { date: "18 Jun 2026", time: "14:40", worker: "Megan", note: "Accompanied Reaper to the Rift shop. Positive mood, engaged well with staff and peers.", plan: "Wellbeing & getting out", att: ["outing_photo.jpg", "bus_receipt.pdf"] },
//     { date: "16 Jun 2026", time: "10:20", worker: "Adnan", note: "Supported attendance at blood test; followed up optician lenses. No concerns raised.", plan: "Health", att: ["appointment_letter.pdf"] }
//   ];

//   const initialKws = [
//     { date: "19 Jun 2026", worker: "Omar Mahmood", topic: "Daily Routine & Self-Care", note: "Worked through a simple morning routine and agreed a fixed laundry day. Reaper engaged and set up a laundry basket.", goal: "Wash and dress before midday on 4 days; laundry on Mondays.", att: ["kws_record_19jun.pdf"] },
//     { date: "12 Jun 2026", worker: "Omar Mahmood", topic: "Emotional Wellbeing & Getting Out", note: "Built a 'what helps me cope' plan in Reaper's own words and planned a community outing together.", goal: "One community activity before the next session.", att: ["kws_record_12jun.pdf"] },
//     { date: "05 Jun 2026", worker: "Megan", topic: "Saving for Move-On", note: "Set up the £100/month savings habit and looked at more cost-effective food shopping.", goal: "Start the savings habit; complete one supermarket shop.", att: ["kws_record_05jun.pdf"] }
//   ];

//   // --- State Architecture ---
//   const [activeFolderIndex, setActiveFolderIndex] = useState(0);
//   const [logs, setLogs] = useState(initialLogs);
//   const [kws, setKws] = useState(initialKws);
//   const [toastMessage, setToastMessage] = useState('');
  
//   // Form handling state
//   const [isFormOpen, setIsFormOpen] = useState(false);
//   const [editingIndex, setEditingIndex] = useState(-1); 
//   const [formFields, setFormFields] = useState({
//     date: '22 Jun 2026',
//     time: '',
//     worker: initialTeam[0],
//     note: '',
//     topic: '',
//     goal: ''
//   });

//   // --- Folder Definition List ---
//   const folders = [
//     { t: "About me", about: true },
//     { t: "Support & planning", d: [["Support plan", "Updated 10 Jun 2026"], ["Placement plan & agreement", "Signed on admission"], ["Risk assessment", "Updated 17 Jun 2026"], ["Missing & CSE risk plans", "On file"], ["Pathway plan (LA copy)", "On file"], ["Young person's voice booklet", "Completed 17 Jun 2026"], ["Review minutes", "Jun 2026"]] },
//     { t: "Daily logs", kind: "log", add: "Add log entry" },
//     { t: "Key working sessions", kind: "kws", add: "Add session" },
//     { t: "Outcomes", d: [["Placement stability", "<span style='color:#3F7A69'>On track</span> · reviewed Jun 2026"], ["Education, training or employment", "<span style='color:rgba(43,39,31,.5)'>NEET — active engagement plan in place</span>"], ["Health needs met & healthy lifestyle", "<span style='color:#3F7A69'>On track</span> · appointments attended"], ["Independent living skills", "<span style='color:rgba(43,39,31,.5)'>Progressing</span> · independence passport underway"], ["Involved in decisions about their life", "<span style='color:#3F7A69'>Evidenced</span> · voice booklet + reviews"]] },
//     { t: "Identity & status", d: [["ID & proof of date of birth", "On file"], ["Immigration / legal status", "N/A — recorded"], ["NI number & right to work", "On file"], ["Consent forms", "Signed"]] },
//     { t: "Health & wellbeing", d: [["GP / dentist / optician registration", "On file"], ["Appointments log", "Updated Jun 2026"], ["Mental health & wellbeing record", "Ongoing"], ["Medication record", "N/A — recorded"]] },
//     { t: "Education & work", d: [["Personal Education Plan (PEP)", "On file"], ["EET record & plan", "Updated Jun 2026"], ["Progress report to social worker", "Sent Jun 2026"]] },
//     { t: "Independence & money", d: [["Independence passport & progress", "In progress"], ["Money & benefits record", "Updated Jun 2026"], ["Savings plan", "Agreed — £100/mo"]] },
//     { t: "Safeguarding", d: [["Safeguarding chronology", "Updated Jun 2026"], ["Incident & Reg 27 cross-references", "Linked to register"], ["Missing episodes", "None recorded"], ["Advocacy & complaints access", "Recorded"]] },
//     { t: "Accommodation & rights", d: [["Licence / occupancy agreement", "Signed"], ["Young person's guide issued", "Acknowledged"], ["Out-of-hours contacts", "Accessible to YP"], ["Fire & H&S induction", "Recorded"]] },
//     { t: "Professional feedback", d: [["Social worker feedback", "Jun 2026"], ["IRO / Virtual School / YOS", "Requested"], ["Key contacts sheet", "Updated Jun 2026"], ["Correspondence log", "On file"]] }
//   ];

//   const currentFolder = folders[activeFolderIndex];

//   // --- Helper Functions ---
//   const triggerToast = (msg) => {
//     setToastMessage(msg);
//     setTimeout(() => setToastMessage(''), 2600);
//   };

//   const getInitials = (name) => {
//     const parts = name.trim().split(/\s+/);
//     return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
//   };

//   // --- SVG Icon Generator Component ---
//   const Icon = ({ name, size = 24 }) => {
//     const paths = {
//       folder: 'M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.2h8.5A1.5 1.5 0 0 1 21 8.7V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
//       chev: 'M9 6l6 6-6 6',
//       pencil: 'M16 4l4 4M3 21l1.2-4.2L15 6l3 3L7.2 19.8 3 21z',
//       send: 'M21 3L10 14M21 3l-7 18-3.5-7.5L3 10z',
//       trash: 'M4 7h16M9 7V4.5h6V7M6.5 7l.9 12.6a1 1 0 0 0 1 .9h7.2a1 1 0 0 0 1-.9L17.5 7',
//       plus: 'M12 5v14M5 12h14',
//       clip: 'M20.4 11.6l-8 8a4.2 4.2 0 0 1-6-6l8.2-8.2a2.7 2.7 0 0 1 3.9 3.8l-8.1 8.1a1.3 1.3 0 0 1-1.9-1.8l7.1-7.1',
//       photo: 'M4 16l4.5-4 3 2.5L16 9l4 5',
//       file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 16.5h5',
//       check: 'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M8.4 12.3l2.5 2.5 4.7-5.2'
//     };

//     return (
//       <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
//         {name === 'photo' ? (
//           <>
//             <rect x="4" y="5" width="16" height="14" rx="1.5"/>
//             <circle cx="9" cy="10" r="1.4"/>
//             <path d="M4 16l4.5-4 3 2.5L16 9l4 5"/>
//           </>
//         ) : name === 'check' ? (
//           <>
//             <circle cx="12" cy="12" r="9"/>
//             <path d="M8.4 12.3l2.5 2.5 4.7-5.2"/>
//           </>
//         ) : (
//           <path d={paths[name]} />
//         )}
//       </svg>
//     );
//   };

//   // --- Actions & Mutations ---
//   const handleOpenAddForm = () => {
//     setEditingIndex(-1);
//     setFormFields({
//       date: '22 Jun 2026',
//       time: '',
//       worker: initialTeam[0],
//       note: '',
//       topic: '',
//       goal: ''
//     });
//     setIsFormOpen(true);
//   };

//   const handleOpenEditForm = (index, item) => {
//     setEditingIndex(index);
//     setFormFields({
//       date: item.date,
//       time: item.time || '',
//       worker: item.worker,
//       note: item.note,
//       topic: item.topic || '',
//       goal: item.goal || ''
//     });
//     setIsFormOpen(true);
//   };

//   const handleSaveForm = () => {
//     const isKws = currentFolder.kind === 'kws';
//     const activeDataset = isKws ? kws : logs;
//     const setDataset = isKws ? setKws : setLogs;

//     let targetItem = {
//       date: formFields.date || '22 Jun 2026',
//       worker: formFields.worker,
//       note: formFields.note || '(no note)',
//       att: editingIndex >= 0 ? activeDataset[editingIndex].att : []
//     };

//     if (isKws) {
//       targetItem.topic = formFields.topic || '(untitled session)';
//       targetItem.goal = formFields.goal || '';
//     } else {
//       targetItem.time = formFields.time || '—';
//       targetItem.plan = editingIndex >= 0 ? activeDataset[editingIndex].plan : '';
//     }

//     let updatedList = [...activeDataset];
//     if (editingIndex >= 0) {
//       updatedList[editingIndex] = targetItem;
//     } else {
//       updatedList.unshift(targetItem);
//     }

//     setDataset(updatedList);
//     setIsFormOpen(false);
//     setEditingIndex(-1);
//   };

//   const handleDeleteItem = (index) => {
//     const isKws = currentFolder.kind === 'kws';
//     const activeDataset = isKws ? kws : logs;
//     const setDataset = isKws ? setKws : setLogs;

//     const updatedList = [...activeDataset];
//     updatedList.splice(index, 1);
//     setDataset(updatedList);
//     setIsFormOpen(false);
//   };

//   const handleNotify = (item) => {
//     const label = currentFolder.kind === 'kws' ? 'Session' : 'Log';
//     triggerToast(`${label} shared with ${item.worker.split(' ')[0]}’s social worker`);
//   };

//   return (
//     <div style={{ backgroundColor: '#121110', minHeight: '100vh', display: 'flex', justifyContent: 'center', padding: '32px 16px', fontFamily: '"Instrument Sans", system-ui, sans-serif' }}>
      
//       {/* Global Embedded Fonts & Dynamic Responsive Styles */}
//       <style dangerouslySetInnerHTML={{__html: `
//         @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Instrument+Sans:wght@400;500&family=Spline+Sans+Mono:wght@400&display=swap');
//         @media(max-width:560px) {
//           .main-grid { grid-template-columns: 1fr !important; }
//         }
//       `}} />

//       <div style={{ width: '100%', maxWidth: '720px', backgroundColor: '#000', color: '#F4EFE0', border: '0.5px solid rgba(244,239,224,.14)', borderRadius: '14px', overflow: 'hidden', height: 'fit-content' }}>
        
//         {/* Header */}
//         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '0.5px solid rgba(244,239,224,.10)' }}>
//           <span style={{ fontFamily: '"Libre Baskerville", serif', fontSize: '17px', fontWeight: 700 }}>
//             <span>Reg</span><span style={{ color: 'rgba(244,239,224,.45)' }}>well</span>
//           </span>
//           <span style={{ fontFamily: '"Spline Sans Mono", monospace', textTransform: 'uppercase', letterSpacing: '.14em', fontSize: '10px', color: 'rgba(244,239,224,.4)' }}>
//             Young person file
//           </span>
//         </div>

//         {/* Profile Info Summary */}
//         <div style={{ textAlign: 'center', padding: '15px 18px 16px', borderBottom: '0.5px solid rgba(244,239,224,.10)' }}>
//           <span style={{ display: 'inline-flex', width: '44px', height: '44px', borderRadius: '50%', border: '1px solid rgba(163,193,173,.42)', alignItems: 'center', justifyContent: 'center' }}>
//             <svg viewBox="0 0 60 66" width="32" height="36" fill="none" stroke="#F4EFE0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
//               <path d="M30 10 C39 10 44 16 44 23 C44 31 38 36 30 36 C22 36 16 31 16 23 C16 16 21 10 30 10 Z"/>
//               <circle cx="25" cy="23" r="1.7" fill="#F4EFE0" stroke="none"/><circle cx="35" cy="23" r="1.7" fill="#F4EFE0" stroke="none"/>
//               <path d="M25.5 28 Q30 32 34.5 28" strokeWidth="1.7"/>
//               <path d="M19 39 C16 47 16 52 17 57 L43 57 C44 52 44 47 41 39"/>
//             </svg>
//           </span>
//           <div style={{ fontFamily: '"Libre Baskerville", serif', fontSize: '16px', marginTop: '8px' }}>Reaper Mills Bloodthorn</div>
//           <div style={{ fontSize: '11px', color: 'rgba(244,239,224,.48)', marginTop: '3px' }}>
//             19 yrs &nbsp;·&nbsp; Standalone flat, Peterborough &nbsp;·&nbsp; Keyworker: Omar Mahmood
//           </div>
//         </div>

//         {/* Application Workspace Split Grid */}
//         <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,238px) minmax(0,1fr)', minHeight: '380px' }} className="main-grid">
          
//           {/* Navigation Directory (Left Pane) */}
//           <div style={{ borderRight: '0.5px solid rgba(244,239,224,.10)', padding: '6px 0' }}>
//             {folders.map((folder, idx) => {
//               const isActive = idx === activeFolderIndex;
//               return (
//                 <div
//                   key={idx}
//                   onClick={() => { setActiveFolderIndex(idx); setIsFormOpen(false); }}
//                   style={{
//                     display: 'flex', alignItems: 'center', gap: '11px', padding: '11px 18px', cursor: 'pointer',
//                     fontSize: '13.5px', borderLeft: '2px solid transparent',
//                     color: isActive ? '#F4EFE0' : 'rgba(244,239,224,.6)',
//                     backgroundColor: isActive ? 'rgba(63,122,105,.12)' : 'transparent',
//                     borderLeftColor: isActive ? '#3F7A69' : 'transparent',
//                   }}
//                   onMouseEnter={(e) => {
//                     if(!isActive) {
//                       e.currentTarget.style.color = '#F4EFE0';
//                       e.currentTarget.style.backgroundColor = 'rgba(244,239,224,.03)';
//                     }
//                   }}
//                   onMouseLeave={(e) => {
//                     if(!isActive) {
//                       e.currentTarget.style.color = 'rgba(244,239,224,.6)';
//                       e.currentTarget.style.backgroundColor = 'transparent';
//                     }
//                   }}
//                 >
//                   <span style={{ color: isActive ? '#A3C1AD' : 'rgba(163,193,173,.5)', display: 'inline-flex' }}>
//                     <Icon name="folder" size={18} />
//                   </span>
//                   {folder.t}
//                 </div>
//               );
//             })}
//           </div>

//           {/* Active File Context Content View (Right Pane) */}
//           <div style={{ backgroundColor: '#F2ECDC', color: '#2B271F', padding: '16px 18px 12px' }}>
            
//             {/* Folder Header Context */}
//             <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '.14em', color: '#3F7A69', marginBottom: '12px' }}>
//               {currentFolder.t}
//             </div>

//             {/* Custom Interactive Feedback Alerts */}
//             {toastMessage && (
//               <div style={{ backgroundColor: 'rgba(63,122,105,.14)', border: '0.5px solid rgba(63,122,105,.4)', color: '#2B5046', borderRadius: '8px', padding: '8px 12px', fontSize: '12px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '7px' }}>
//                 <span style={{ color: '#3F7A69', display: 'inline-flex' }}><Icon name="check" size={15} /></span>
//                 {toastMessage}
//               </div>
//             )}

//             {/* --- Render Module: About Me Panel --- */}
//             {currentFolder.about && (
//               <>
//                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
//                   <span style={{ fontSize: '11.5px', color: 'rgba(43,39,31,.5)' }}>In Reaper’s words</span>
//                   <button onClick={() => triggerToast('About me is editable here')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'transparent', border: '0.5px solid rgba(43,39,31,.25)', borderRadius: '8px', padding: '7px 13px', fontSize: '12.5px', fontFamily: 'inherit', color: 'rgba(43,39,31,.7)', cursor: 'pointer' }}>
//                     <Icon name="pencil" size={14} />Edit
//                   </button>
//                 </div>
//                 {initialAbout.map((block, i) => (
//                   <div key={i} style={{ backgroundColor: '#FBF8EF', border: '0.5px solid rgba(43,39,31,.14)', borderRadius: '10px', padding: '13px 15px', marginBottom: '10px' }}>
//                     <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.1em', color: '#3F7A69', marginBottom: '6px' }}>{block[0]}</div>
//                     <div style={{ fontSize: '13px', color: 'rgba(43,39,31,.85)', lineHeight: 1.6 }}>{block[1]}</div>
//                   </div>
//                 ))}
//               </>
//             )}

//             {/* --- Render Module: Daily Logs & Key Working Sessions --- */}
//             {currentFolder.kind && (
//               <>
//                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
//                   <span style={{ fontSize: '11.5px', color: 'rgba(43,39,31,.5)' }}>
//                     {(currentFolder.kind === 'kws' ? kws.length : logs.length) + (currentFolder.kind === 'kws' ? ' sessions' : ' entries')}
//                   </span>
//                   <button onClick={handleOpenAddForm} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#3F7A69', color: '#F4EFE0', border: 'none', borderRadius: '8px', padding: '7px 13px', fontSize: '12.5px', fontFamily: 'inherit', cursor: 'pointer' }}>
//                     <Icon name="plus" size={15} />{currentFolder.add}
//                   </button>
//                 </div>

//                 {/* Inline Editing & Creation Form Container */}
//                 {isFormOpen && (
//                   <div style={{ backgroundColor: '#FBF8EF', border: '0.5px solid rgba(43,39,31,.16)', borderRadius: '10px', padding: '14px', marginBottom: '12px' }}>
                    
//                     {currentFolder.kind === 'kws' ? (
//                       <>
//                         <div style={{ marginBottom: '10px' }}>
//                           <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.1em', color: 'rgba(43,39,31,.5)', marginBottom: '4px' }}>Date</div>
//                           <input value={formFields.date} onChange={(e) => setFormFields({...formFields, date: e.target.value})} style={{ width: '100%', backgroundColor: '#fff', border: '0.5px solid rgba(43,39,31,.2)', borderRadius: '7px', padding: '8px 10px', fontSize: '13px', color: '#2B271F' }} />
//                         </div>
//                         <div style={{ marginBottom: '10px' }}>
//                           <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.1em', color: 'rgba(43,39,31,.5)', marginBottom: '4px' }}>Session topic</div>
//                           <input value={formFields.topic} onChange={(e) => setFormFields({...formFields, topic: e.target.value})} placeholder="e.g. Daily Routine & Self-Care" style={{ width: '100%', backgroundColor: '#fff', border: '0.5px solid rgba(43,39,31,.2)', borderRadius: '7px', padding: '8px 10px', fontSize: '13px', color: '#2B271F' }} />
//                         </div>
//                       </>
//                     ) : (
//                       <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
//                         <div>
//                           <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.1em', color: 'rgba(43,39,31,.5)', marginBottom: '4px' }}>Date</div>
//                           <input value={formFields.date} onChange={(e) => setFormFields({...formFields, date: e.target.value})} style={{ width: '100%', backgroundColor: '#fff', border: '0.5px solid rgba(43,39,31,.2)', borderRadius: '7px', padding: '8px 10px', fontSize: '13px', color: '#2B271F' }} />
//                         </div>
//                         <div>
//                           <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.1em', color: 'rgba(43,39,31,.5)', marginBottom: '4px' }}>Time</div>
//                           <input value={formFields.time} onChange={(e) => setFormFields({...formFields, time: e.target.value})} placeholder="e.g. 14:30" style={{ width: '100%', backgroundColor: '#fff', border: '0.5px solid rgba(43,39,31,.2)', borderRadius: '7px', padding: '8px 10px', fontSize: '13px', color: '#2B271F' }} />
//                         </div>
//                       </div>
//                     )}

//                     <div style={{ marginBottom: '10px' }}>
//                       <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.1em', color: 'rgba(43,39,31,.5)', marginBottom: '4px' }}>
//                         {currentFolder.kind === 'kws' ? 'Keyworker' : 'Support worker'}
//                       </div>
//                       <select value={formFields.worker} onChange={(e) => setFormFields({...formFields, worker: e.target.value})} style={{ width: '100%', backgroundColor: '#fff', border: '0.5px solid rgba(43,39,31,.2)', borderRadius: '7px', padding: '8px 10px', fontSize: '13px', color: '#2B271F' }}>
//                         {initialTeam.map((w, i) => <option key={i}>{w}</option>)}
//                       </select>
//                     </div>

//                     <div>
//                       <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.1em', color: 'rgba(43,39,31,.5)', marginBottom: '4px' }}>
//                         {currentFolder.kind === 'kws' ? 'Session summary' : 'Log note'}
//                       </div>
//                       <textarea rows="3" value={formFields.note} onChange={(e) => setFormFields({...formFields, note: e.target.value})} style={{ width: '100%', backgroundColor: '#fff', border: '0.5px solid rgba(43,39,31,.2)', borderRadius: '7px', padding: '8px 10px', fontSize: '13px', color: '#2B271F', resize: 'vertical' }} />
//                     </div>

//                     {currentFolder.kind === 'kws' && (
//                       <div style={{ marginTop: '10px' }}>
//                         <div style={{ fontFamily: '"Spline Sans Mono", monospace', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '.1em', color: 'rgba(43,39,31,.5)', marginBottom: '4px' }}>Agreed goal</div>
//                         <input value={formFields.goal} onChange={(e) => setFormFields({...formFields, goal: e.target.value})} style={{ width: '100%', backgroundColor: '#fff', border: '0.5px solid rgba(43,39,31,.2)', borderRadius: '7px', padding: '8px 10px', fontSize: '13px', color: '#2B271F' }} />
//                       </div>
//                     )}

//                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
//                       <button onClick={() => triggerToast('File picker opens here (demo)')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'transparent', border: '0.5px solid rgba(43,39,31,.25)', borderRadius: '8px', padding: '7px 13px', fontSize: '12.5px', color: 'rgba(43,39,31,.7)', cursor: 'pointer' }}>
//                         <Icon name="clip" size={14} />Attach
//                       </button>
//                       <div style={{ display: 'flex', gap: '8px' }}>
//                         <button onClick={() => setIsFormOpen(false)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'transparent', border: '0.5px solid rgba(43,39,31,.25)', borderRadius: '8px', padding: '7px 13px', fontSize: '12.5px', color: 'rgba(43,39,31,.7)', cursor: 'pointer' }}>Cancel</button>
//                         <button onClick={handleSaveForm} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#3F7A69', color: '#F4EFE0', border: 'none', borderRadius: '8px', padding: '7px 13px', fontSize: '12.5px', cursor: 'pointer' }}>
//                           {editingIndex >= 0 ? 'Save changes' : 'Save'}
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {/* Entry Iteration Loop */}
//                 {(currentFolder.kind === 'kws' ? kws : logs).map((entry, idx) => {
//                   const linkLabel = currentFolder.kind === 'kws' ? (entry.goal ? `↳ Goal: ${entry.goal}` : '') : (entry.plan ? `↳ ${entry.plan}` : '');
//                   return (
//                     <div key={idx} style={{ backgroundColor: '#FBF8EF', border: '0.5px solid rgba(43,39,31,.14)', borderRadius: '10px', padding: '13px 15px', marginBottom: '10px' }}>
//                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
//                         <span>
//                           <span style={{ fontSize: '13px', fontWeight: 500, color: '#2B271F' }}>{entry.date}</span>
//                           {entry.time && <span style={{ fontSize: '12px', color: 'rgba(43,39,31,.5)' }}> · {entry.time}</span>}
//                         </span>
//                         <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'rgba(43,39,31,.65)', whiteSpace: 'nowrap' }}>
//                           <span style={{ width: '19px', height: '19px', borderRadius: '50%', backgroundColor: 'rgba(63,122,105,.16)', color: '#3F7A69', fontSize: '9px', display: 'inline-flex', alignItems: 'center', fontWeight: 500, justifyContent: 'center' }}>
//                             {getInitials(entry.worker)}
//                           </span>
//                           {entry.worker}
//                         </span>
//                       </div>
                      
//                       {entry.topic && <div style={{ fontSize: '13.5px', fontWeight: 500, color: '#2B271F', marginBottom: '4px' }}>{entry.topic}</div>}
//                       <div style={{ fontSize: '13px', color: 'rgba(43,39,31,.82)', lineHeight: '1.55' }}>{entry.note}</div>
//                       {linkLabel && <div style={{ fontSize: '11px', color: '#3F7A69', marginTop: '7px' }}>{linkLabel}</div>}
                      
//                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderTop: '0.5px solid rgba(43,39,31,.1)', marginTop: '11px', paddingTop: '10px' }}>
//                         <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
//                           {entry.att && entry.att.length > 0 ? entry.att.map((a, fileIdx) => (
//                             <span key={fileIdx} onClick={() => triggerToast('File open trigger')} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', border: '0.5px solid rgba(43,39,31,.22)', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', color: 'rgba(43,39,31,.7)', cursor: 'pointer' }}>
//                               <Icon name={/\.pdf$/.test(a) ? 'file' : 'photo'} size={13} />{a}
//                             </span>
//                           )) : (
//                             <span style={{ fontSize: '11px', color: 'rgba(43,39,31,.35)' }}>No attachments</span>
//                           )}
//                         </div>
//                         <div style={{ display: 'flex', gap: '6px' }}>
//                           <button onClick={() => handleOpenEditForm(idx, entry)} title="Edit" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '7px', border: '0.5px solid rgba(43,39,31,.16)', backgroundColor: 'transparent', color: 'rgba(43,39,31,.5)', cursor: 'pointer' }}><Icon name="pencil" size={15} /></button>
//                           <button onClick={() => handleNotify(entry)} title="Notify professional" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '7px', border: '0.5px solid rgba(43,39,31,.16)', backgroundColor: 'transparent', color: 'rgba(43,39,31,.5)', cursor: 'pointer' }}><Icon name="send" size={15} /></button>
//                           <button onClick={() => handleDeleteItem(idx)} title="Delete" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '7px', border: '0.5px solid rgba(43,39,31,.16)', backgroundColor: 'transparent', color: 'rgba(43,39,31,.5)', cursor: 'pointer' }}><Icon name="trash" size={15} /></button>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </>
//             )}

//             {/* --- Render Module: Tabulated Standard Compliance Records --- */}
//             {!currentFolder.about && !currentFolder.kind && currentFolder.d && (
//               currentFolder.d.map((row, i) => (
//                 <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '13px 4px', borderTop: i === 0 ? 'none' : '0.5px solid rgba(43,39,31,.13)', cursor: 'pointer' }}>
//                   <div style={{ flex: 1 }}>
//                     <div style={{ fontSize: '14px' }}>{row[0]}</div>
//                     <div style={{ fontSize: '11.5px', color: 'rgba(43,39,31,.5)', marginTop: '2px' }} dangerouslySetInnerHTML={{ __html: row[1] }} />
//                   </div>
//                   <span style={{ color: '#3F7A69', display: 'inline-flex', opacity: .45 }}><Icon name="chev" size={17} /></span>
//                 </div>
//               ))
//             )}

//           </div>
//         </div>

//         {/* Footer Area */}
//         <div style={{ borderTop: '0.5px solid rgba(244,239,224,.10)', padding: '13px 18px' }}>
//           <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
//             <span style={{ fontFamily: '"Libre Baskerville", serif', fontSize: '13px' }}>
//               <span>Reg</span><span style={{ color: 'rgba(244,239,224,.45)' }}>well</span>
//               <span style={{ fontFamily: '"Instrument Sans", sans-serif', color: 'rgba(244,239,224,.4)', fontSize: '11.5px' }}> &nbsp;— compliance for supported accommodation</span>
//             </span>
//             <div style={{ display: 'flex', gap: '16px', fontSize: '11.5px' }}>
//               <a style={{ color: 'rgba(244,239,224,.5)', cursor: 'pointer', textDecoration: 'none' }}>Privacy</a>
//               <a style={{ color: 'rgba(244,239,224,.5)', cursor: 'pointer', textDecoration: 'none' }}>Data protection</a>
//               <a style={{ color: 'rgba(244,239,224,.5)', cursor: 'pointer', textDecoration: 'none' }}>Support</a>
//             </div>
//           </div>
//           <div style={{ fontSize: '10.5px', color: 'rgba(244,239,224,.3)', marginTop: '7px' }}>
//             Aligned to the Supported Accommodation (England) Regulations 2023 &nbsp;·&nbsp; © 2026 Regwell
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// }



'use client';

import React, { useState } from 'react';

export default function RegwellPrototype() {
  // --- Static/Initial Mock Data ---
  const initialTeam = ["Omar Mahmood", "Megan", "Adnan", "Jamie"];
  
  const initialAbout = [
    ["A bit about me", "I'm Reaper. I'm 19 and I've got my own flat in Peterborough. I'm starting to feel more settled and getting out a bit more than I used to."],
    ["What I like", "The Rift shop, getting out for a walk, a fresh haircut. I like calm company and people who don't rush me."],
    ["What helps me when things are hard", "Small steps, not too much at once. Someone calm checking in. Getting outside lifts my mood."],
    ["People who matter to me", "Omar, my keyworker, and the staff who support me. My PA, Cheryl."],
    ["What I'm working towards", "Keeping a routine, looking after myself, saving a bit each month, and feeling ready to move on when the time's right."]
  ];

  const initialLogs = [
    { date: "20 Jun 2026", time: "09:15", worker: "Omar Mahmood", note: "Prompted Reaper with morning self-care and breakfast; encouraged him out for a short walk. Calm and cooperative throughout.", plan: "Routine & self-care", att: ["walk_checkin.jpg"] },
    { date: "18 Jun 2026", time: "14:40", worker: "Megan", note: "Accompanied Reaper to the Rift shop. Positive mood, engaged well with staff and peers.", plan: "Wellbeing & getting out", att: ["outing_photo.jpg", "bus_receipt.pdf"] },
    { date: "16 Jun 2026", time: "10:20", worker: "Adnan", note: "Supported attendance at blood test; followed up optician lenses. No concerns raised.", plan: "Health", att: ["appointment_letter.pdf"] }
  ];

  const initialKws = [
    { date: "19 Jun 2026", worker: "Omar Mahmood", topic: "Daily Routine & Self-Care", note: "Worked through a simple morning routine and agreed a fixed laundry day. Reaper engaged and set up a laundry basket.", goal: "Wash and dress before midday on 4 days; laundry on Mondays.", att: ["kws_record_19jun.pdf"] },
    { date: "12 Jun 2026", worker: "Omar Mahmood", topic: "Emotional Wellbeing & Getting Out", note: "Built a 'what helps me cope' plan in Reaper's own words and planned a community outing together.", goal: "One community activity before the next session.", att: ["kws_record_12jun.pdf"] },
    { date: "05 Jun 2026", worker: "Megan", topic: "Saving for Move-On", note: "Set up the £100/month savings habit and looked at more cost-effective food shopping.", goal: "Start the savings habit; complete one supermarket shop.", att: ["kws_record_05jun.pdf"] }
  ];

  // --- State Architecture ---
  const [activeFolderIndex, setActiveFolderIndex] = useState(0);
  const [logs, setLogs] = useState(initialLogs);
  const [kws, setKws] = useState(initialKws);
  const [toastMessage, setToastMessage] = useState('');
  
  // Form handling state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(-1); 
  const [formFields, setFormFields] = useState({
    date: '22 Jun 2026',
    time: '',
    worker: initialTeam[0],
    note: '',
    topic: '',
    goal: ''
  });

  // --- Folder Definition List ---
  const folders = [
    { t: "About me", about: true },
    { t: "Support & planning", d: [["Support plan", "Updated 10 Jun 2026"], ["Placement plan & agreement", "Signed on admission"], ["Risk assessment", "Updated 17 Jun 2026"], ["Missing & CSE risk plans", "On file"], ["Pathway plan (LA copy)", "On file"], ["Young person's voice booklet", "Completed 17 Jun 2026"], ["Review minutes", "Jun 2026"]] },
    { t: "Daily logs", kind: "log", add: "Add log entry" },
    { t: "Key working sessions", kind: "kws", add: "Add session" },
    { t: "Outcomes", d: [["Placement stability", "<span class='text-[#3F7A69]'>On track</span> · reviewed Jun 2026"], ["Education, training or employment", "<span class='text-[#2b271f]/50'>NEET — active engagement plan in place</span>"], ["Health needs met & healthy lifestyle", "<span class='text-[#3F7A69]'>On track</span> · appointments attended"], ["Independent living skills", "<span class='text-[#2b271f]/50'>Progressing</span> · independence passport underway"], ["Involved in decisions about their life", "<span class='text-[#3F7A69]'>Evidenced</span> · voice booklet + reviews"]] },
    { t: "Identity & status", d: [["ID & proof of date of birth", "On file"], ["Immigration / legal status", "N/A — recorded"], ["NI number & right to work", "On file"], ["Consent forms", "Signed"]] },
    { t: "Health & wellbeing", d: [["GP / dentist / optician registration", "On file"], ["Appointments log", "Updated Jun 2026"], ["Mental health & wellbeing record", "Ongoing"], ["Medication record", "N/A — recorded"]] },
    { t: "Education & work", d: [["Personal Education Plan (PEP)", "On file"], ["EET record & plan", "Updated Jun 2026"], ["Progress report to social worker", "Sent Jun 2026"]] },
    { t: "Independence & money", d: [["Independence passport & progress", "In progress"], ["Money & benefits record", "Updated Jun 2026"], ["Savings plan", "Agreed — £100/mo"]] },
    { t: "Safeguarding", d: [["Safeguarding chronology", "Updated Jun 2026"], ["Incident & Reg 27 cross-references", "Linked to register"], ["Missing episodes", "None recorded"], ["Advocacy & complaints access", "Recorded"]] },
    { t: "Accommodation & rights", d: [["Licence / occupancy agreement", "Signed"], ["Young person's guide issued", "Acknowledged"], ["Out-of-hours contacts", "Accessible to YP"], ["Fire & H&S induction", "Recorded"]] },
    { t: "Professional feedback", d: [["Social worker feedback", "Jun 2026"], ["IRO / Virtual School / YOS", "Requested"], ["Key contacts sheet", "Updated Jun 2026"], ["Correspondence log", "On file"]] }
  ];

  const currentFolder = folders[activeFolderIndex];

  // --- Helper Functions ---
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2600);
  };

  const getInitials = (name) => {
    const parts = name.trim().split(/\s+/);
    return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  };

  // --- SVG Icon Generator Component ---
  const Icon = ({ name, size = 24 }) => {
    const paths = {
      folder: 'M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.2h8.5A1.5 1.5 0 0 1 21 8.7V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
      chev: 'M9 6l6 6-6 6',
      pencil: 'M16 4l4 4M3 21l1.2-4.2L15 6l3 3L7.2 19.8 3 21z',
      send: 'M21 3L10 14M21 3l-7 18-3.5-7.5L3 10z',
      trash: 'M4 7h16M9 7V4.5h6V7M6.5 7l.9 12.6a1 1 0 0 0 1 .9h7.2a1 1 0 0 0 1-.9L17.5 7',
      plus: 'M12 5v14M5 12h14',
      clip: 'M20.4 11.6l-8 8a4.2 4.2 0 0 1-6-6l8.2-8.2a2.7 2.7 0 0 1 3.9 3.8l-8.1 8.1a1.3 1.3 0 0 1-1.9-1.8l7.1-7.1',
      photo: 'M4 16l4.5-4 3 2.5L16 9l4 5',
      file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 16.5h5',
      check: 'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M8.4 12.3l2.5 2.5 4.7-5.2'
    };

    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {name === 'photo' ? (
          <>
            <rect x="4" y="5" width="16" height="14" rx="1.5"/>
            <circle cx="9" cy="10" r="1.4"/>
            <path d="M4 16l4.5-4 3 2.5L16 9l4 5"/>
          </>
        ) : name === 'check' ? (
          <>
            <circle cx="12" cy="12" r="9"/>
            <path d="M8.4 12.3l2.5 2.5 4.7-5.2"/>
          </>
        ) : (
          <path d={paths[name]} />
        )}
      </svg>
    );
  };

  // --- Actions & Mutations ---
  const handleOpenAddForm = () => {
    setEditingIndex(-1);
    setFormFields({
      date: '22 Jun 2026',
      time: '',
      worker: initialTeam[0],
      note: '',
      topic: '',
      goal: ''
    });
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (index, item) => {
    setEditingIndex(index);
    setFormFields({
      date: item.date,
      time: item.time || '',
      worker: item.worker,
      note: item.note,
      topic: item.topic || '',
      goal: item.goal || ''
    });
    setIsFormOpen(true);
  };

  const handleSaveForm = () => {
    const isKws = currentFolder.kind === 'kws';
    const activeDataset = isKws ? kws : logs;
    const setDataset = isKws ? setKws : setLogs;

    let targetItem = {
      date: formFields.date || '22 Jun 2026',
      worker: formFields.worker,
      note: formFields.note || '(no note)',
      att: editingIndex >= 0 ? activeDataset[editingIndex].att : []
    };

    if (isKws) {
      targetItem.topic = formFields.topic || '(untitled session)';
      targetItem.goal = formFields.goal || '';
    } else {
      targetItem.time = formFields.time || '—';
      targetItem.plan = editingIndex >= 0 ? activeDataset[editingIndex].plan : '';
    }

    let updatedList = [...activeDataset];
    if (editingIndex >= 0) {
      updatedList[editingIndex] = targetItem;
    } else {
      updatedList.unshift(targetItem);
    }

    setDataset(updatedList);
    setIsFormOpen(false);
    setEditingIndex(-1);
  };

  const handleDeleteItem = (index) => {
    const isKws = currentFolder.kind === 'kws';
    const activeDataset = isKws ? kws : logs;
    const setDataset = isKws ? setKws : setLogs;

    const updatedList = [...activeDataset];
    updatedList.splice(index, 1);
    setDataset(updatedList);
    setIsFormOpen(false);
  };

  const handleNotify = (item) => {
    const label = currentFolder.kind === 'kws' ? 'Session' : 'Log';
    triggerToast(`${label} shared with ${item.worker.split(' ')[0]}’s social worker`);
  };

  return (
    <div className="w-full min-h-screen bg-black text-[#F4EFE0] font-sans antialiased flex flex-col justify-between">
      
      {/* Global Embedded Fonts */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Instrument+Sans:wght@400;500&family=Spline+Sans+Mono:wght@400&display=swap');
        body { font-family: 'Instrument Sans', system-ui, sans-serif; }
      `}} />

      <div>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F4EFE0]/10">
          <span className="font-serif text-xl font-bold tracking-tight">
            <span>Reg</span><span className="text-[#F4EFE0]/45">well</span>
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#F4EFE0]/40">
            Young person file
          </span>
        </div>

        {/* Profile Info Summary */}
        <div className="text-center px-6 py-6 border-b border-[#F4EFE0]/10 bg-gradient-to-b from-neutral-950 to-black">
          <span className="inline-flex w-14 h-14 rounded-full border border-[#A3C1AD]/40 items-center justify-center bg-[#A3C1AD]/5">
            <svg viewBox="0 0 60 66" className="w-8 h-9" fill="none" stroke="#F4EFE0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M30 10 C39 10 44 16 44 23 C44 31 38 36 30 36 C22 36 16 31 16 23 C16 16 21 10 30 10 Z"/>
              <circle cx="25" cy="23" r="1.7" fill="#F4EFE0" stroke="none"/><circle cx="35" cy="23" r="1.7" fill="#F4EFE0" stroke="none"/>
              <path d="M25.5 28 Q30 32 34.5 28" strokeWidth="1.7"/>
              <path d="M19 39 C16 47 16 52 17 57 L43 57 C44 52 44 47 41 39"/>
            </svg>
          </span>
          <div className="font-serif text-lg mt-3 font-semibold">Reaper Mills Bloodthorn</div>
          <div className="text-xs text-[#F4EFE0]/50 mt-1.5 tracking-wide">
            19 yrs &nbsp;·&nbsp; Standalone flat, Peterborough &nbsp;·&nbsp; Keyworker: Omar Mahmood
          </div>
        </div>

        {/* Application Workspace Split Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] min-h-[calc(100vh-240px)]">
          
          {/* Navigation Directory (Left Pane) */}
          <div className="border-b md:border-b-0 md:border-r border-[#F4EFE0]/10 py-4 space-y-0.5">
            {folders.map((folder, idx) => {
              const isActive = idx === activeFolderIndex;
              return (
                <div
                  key={idx}
                  onClick={() => { setActiveFolderIndex(idx); setIsFormOpen(false); }}
                  className={`flex items-center gap-3 px-6 py-3.5 cursor-pointer text-sm transition-all border-l-2 font-medium
                    ${isActive 
                      ? 'text-[#F4EFE0] bg-[#3F7A69]/10 border-[#3F7A69]' 
                      : 'text-[#F4EFE0]/60 border-transparent hover:text-[#F4EFE0] hover:bg-[#F4EFE0]/5'}`}
                >
                  <span className={`inline-flex transition-colors ${isActive ? 'text-[#A3C1AD]' : 'text-[#A3C1AD]/50'}`}>
                    <Icon name="folder" size={18} />
                  </span>
                  {folder.t}
                </div>
              );
            })}
          </div>

          {/* Active File Context Content View (Right Pane) */}
          <div className="bg-[#F2ECDC] text-[#2B271F] p-6 lg:p-8">
            
            {/* Folder Header Context */}
            <div className="font-mono text-xs uppercase tracking-[0.14em] text-[#3F7A69] mb-5 font-semibold">
              {currentFolder.t}
            </div>

            {/* Custom Interactive Feedback Alerts */}
            {toastMessage && (
              <div className="bg-[#3F7A69]/15 border border-[#3F7A69]/40 text-[#2B5046] rounded-xl px-4 py-3 text-sm mb-5 flex items-center gap-2.5 animate-fadeIn">
                <span className="text-[#3F7A69] inline-flex"><Icon name="check" size={16} /></span>
                {toastMessage}
              </div>
            )}

            {/* --- Render Module: About Me Panel --- */}
            {currentFolder.about && (
              <div className="space-y-4 max-w-4xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[#2B271F]/50 font-medium">In Reaper’s words</span>
                  <button onClick={() => triggerToast('About me is editable here')} className="inline-flex items-center gap-1.5 bg-transparent border border-[#2B271F]/25 rounded-lg px-3 py-1.5 text-xs font-medium text-[#2B271F]/70 hover:bg-[#2B271F]/5 transition-colors">
                    <Icon name="pencil" size={13} />Edit
                  </button>
                </div>
                {initialAbout.map((block, i) => (
                  <div key={i} className="bg-[#FBF8EF] border border-[#2B271F]/15 rounded-xl p-5 shadow-sm">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#3F7A69] mb-1.5 font-semibold">{block[0]}</div>
                    <div className="text-sm text-[#2B271F]/85 leading-relaxed font-normal">{block[1]}</div>
                  </div>
                ))}
              </div>
            )}

            {/* --- Render Module: Daily Logs & Key Working Sessions --- */}
            {currentFolder.kind && (
              <div className="space-y-4 max-w-4xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[#2B271F]/50 font-medium">
                    {(currentFolder.kind === 'kws' ? kws.length : logs.length) + (currentFolder.kind === 'kws' ? ' sessions' : ' entries')}
                  </span>
                  <button onClick={handleOpenAddForm} className="inline-flex items-center gap-1.5 bg-[#3F7A69] text-[#F4EFE0] rounded-lg px-4 py-2 text-xs font-medium shadow-sm hover:bg-[#346557] transition-colors">
                    <Icon name="plus" size={14} />{currentFolder.add}
                  </button>
                </div>

                {/* Inline Editing & Creation Form Container */}
                {isFormOpen && (
                  <div className="bg-[#FBF8EF] border border-[#2B271F]/20 rounded-xl p-5 shadow-md animate-slideDown space-y-4">
                    
                    {currentFolder.kind === 'kws' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider text-[#2B271F]/50 mb-1 font-semibold">Date</div>
                          <input value={formFields.date} onChange={(e) => setFormFields({...formFields, date: e.target.value})} className="w-full bg-white border border-[#2B271F]/20 rounded-lg px-3 py-2 text-sm text-[#2B271F] focus:outline-none focus:border-[#3F7A69]" />
                        </div>
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider text-[#2B271F]/50 mb-1 font-semibold">Session topic</div>
                          <input value={formFields.topic} onChange={(e) => setFormFields({...formFields, topic: e.target.value})} placeholder="e.g. Daily Routine & Self-Care" className="w-full bg-white border border-[#2B271F]/20 rounded-lg px-3 py-2 text-sm text-[#2B271F] focus:outline-none focus:border-[#3F7A69]" />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider text-[#2B271F]/50 mb-1 font-semibold">Date</div>
                          <input value={formFields.date} onChange={(e) => setFormFields({...formFields, date: e.target.value})} className="w-full bg-white border border-[#2B271F]/20 rounded-lg px-3 py-2 text-sm text-[#2B271F] focus:outline-none focus:border-[#3F7A69]" />
                        </div>
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider text-[#2B271F]/50 mb-1 font-semibold">Time</div>
                          <input value={formFields.time} onChange={(e) => setFormFields({...formFields, time: e.target.value})} placeholder="e.g. 14:30" className="w-full bg-white border border-[#2B271F]/20 rounded-lg px-3 py-2 text-sm text-[#2B271F] focus:outline-none focus:border-[#3F7A69]" />
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#2B271F]/50 mb-1 font-semibold">
                        {currentFolder.kind === 'kws' ? 'Keyworker' : 'Support worker'}
                      </div>
                      <select value={formFields.worker} onChange={(e) => setFormFields({...formFields, worker: e.target.value})} className="w-full bg-white border border-[#2B271F]/20 rounded-lg px-3 py-2 text-sm text-[#2B271F] focus:outline-none focus:border-[#3F7A69]">
                        {initialTeam.map((w, i) => <option key={i}>{w}</option>)}
                      </select>
                    </div>

                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#2B271F]/50 mb-1 font-semibold">
                        {currentFolder.kind === 'kws' ? 'Session summary' : 'Log note'}
                      </div>
                      <textarea rows="3" value={formFields.note} onChange={(e) => setFormFields({...formFields, note: e.target.value})} className="w-full bg-white border border-[#2B271F]/20 rounded-lg px-3 py-2 text-sm text-[#2B271F] focus:outline-none focus:border-[#3F7A69] resize-none" />
                    </div>

                    {currentFolder.kind === 'kws' && (
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#2B271F]/50 mb-1 font-semibold">Agreed goal</div>
                        <input value={formFields.goal} onChange={(e) => setFormFields({...formFields, goal: e.target.value})} className="w-full bg-white border border-[#2B271F]/20 rounded-lg px-3 py-2 text-sm text-[#2B271F] focus:outline-none focus:border-[#3F7A69]" />
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2">
                      <button onClick={() => triggerToast('File picker opens here (demo)')} className="inline-flex items-center gap-1.5 bg-transparent border border-[#2B271F]/25 rounded-lg px-3 py-1.5 text-xs font-medium text-[#2B271F]/70 hover:bg-[#2B271F]/5">
                        <Icon name="clip" size={13} />Attach
                      </button>
                      <div className="flex gap-2">
                        <button onClick={() => setIsFormOpen(false)} className="inline-flex items-center bg-transparent border border-[#2B271F]/25 rounded-lg px-3 py-1.5 text-xs font-medium text-[#2B271F]/70 hover:bg-[#2B271F]/5">Cancel</button>
                        <button onClick={handleSaveForm} className="inline-flex items-center bg-[#3F7A69] text-[#F4EFE0] rounded-lg px-4 py-1.5 text-xs font-medium hover:bg-[#346557]">
                          {editingIndex >= 0 ? 'Save changes' : 'Save'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Entry Iteration Loop */}
                {(currentFolder.kind === 'kws' ? kws : logs).map((entry, idx) => {
                  const linkLabel = currentFolder.kind === 'kws' ? (entry.goal ? `↳ Goal: ${entry.goal}` : '') : (entry.plan ? `↳ ${entry.plan}` : '');
                  return (
                    <div key={idx} className="bg-[#FBF8EF] border border-[#2B271F]/15 rounded-xl p-5 shadow-sm space-y-3">
                      <div className="flex justify-between items-center gap-4">
                        <span>
                          <span className="text-sm font-semibold text-[#2B271F]">{entry.date}</span>
                          {entry.time && <span className="text-xs text-[#2B271F]/50"> · {entry.time}</span>}
                        </span>
                        <span className="display-inline-flex items-center gap-2 text-xs font-medium text-[#2B271F]/65 whitespace-nowrap">
                          <span className="w-5 h-5 rounded-full bg-[#3F7A69]/15 text-[#3F7A69] text-[10px] inline-flex items-center justify-center font-bold tracking-tight">
                            {getInitials(entry.worker)}
                          </span>
                          {entry.worker}
                        </span>
                      </div>
                      
                      {entry.topic && <div className="text-sm font-semibold text-[#2B271F]">{entry.topic}</div>}
                      <div className="text-sm text-[#2B271F]/80 leading-relaxed font-normal">{entry.note}</div>
                      {linkLabel && <div className="text-xs font-medium text-[#3F7A69] mt-1">{linkLabel}</div>}
                      
                      <div className="flex justify-between items-center flex-wrap gap-3 border-t border-[#2B271F]/10 pt-3 mt-1">
                        <div className="flex flex-wrap gap-2">
                          {entry.att && entry.att.length > 0 ? entry.att.map((a, fileIdx) => (
                            <span key={fileIdx} onClick={() => triggerToast('File open trigger')} className="inline-flex items-center gap-1.5 border border-[#2B271F]/20 rounded-md px-2 py-1 text-xs font-medium text-[#2B271F]/70 cursor-pointer bg-white/50 hover:bg-white">
                              <Icon name={/\.pdf$/.test(a) ? 'file' : 'photo'} size={12} />{a}
                            </span>
                          )) : (
                            <span className="text-xs text-[#2B271F]/35 italic">No attachments</span>
                          )}
                        </div>
                        <div className="flex gap-1.5">
                          <button onClick={() => handleOpenEditForm(idx, entry)} title="Edit" className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#2B271F]/15 bg-transparent text-[#2B271F]/50 hover:text-[#2B271F] hover:bg-[#2B271F]/5 transition-colors"><Icon name="pencil" size={14} /></button>
                          <button onClick={() => handleNotify(entry)} title="Notify professional" className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#2B271F]/15 bg-transparent text-[#2B271F]/50 hover:text-[#2B271F] hover:bg-[#2B271F]/5 transition-colors"><Icon name="send" size={14} /></button>
                          <button onClick={() => handleDeleteItem(idx)} title="Delete" className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#2B271F]/15 bg-transparent text-[#2B271F]/50 hover:text-[#red]/70 hover:bg-red-500/5 transition-colors"><Icon name="trash" size={14} /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* --- Render Module: Tabulated Standard Compliance Records --- */}
            {!currentFolder.about && !currentFolder.kind && currentFolder.d && (
              <div className="max-w-4xl divide-y divide-[#2B271F]/15">
                {currentFolder.d.map((row, i) => (
                  <div key={i} className="flex items-center gap-4 py-4 cursor-pointer group transition-all">
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-[#2B271F] group-hover:text-[#3F7A69] transition-colors">{row[0]}</div>
                      <div className="text-xs text-[#2B271F]/50 mt-1 font-medium" dangerouslySetInnerHTML={{ __html: row[1] }} />
                    </div>
                    <span className="text-[#3F7A69] inline-flex opacity-45 group-hover:opacity-100 transition-opacity"><Icon name="chev" size={16} /></span>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Footer Area */}
      <div className="border-t border-[#F4EFE0]/10 px-6 py-5 bg-neutral-950 mt-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-serif text-sm font-medium text-center sm:text-left">
            <span>Reg</span><span className="text-[#F4EFE0]/45">well</span>
            <span className="font-sans color-[#F4EFE0]/40 text-xs font-normal"> &nbsp;— compliance for supported accommodation</span>
          </span>
          <div className="flex gap-5 text-xs text-[#F4EFE0]/50 font-medium">
            <a className="hover:text-[#F4EFE0] cursor-pointer transition-colors">Privacy</a>
            <a className="hover:text-[#F4EFE0] cursor-pointer transition-colors">Data protection</a>
            <a className="hover:text-[#F4EFE0] cursor-pointer transition-colors">Support</a>
          </div>
        </div>
        <div className="text-[11px] text-[#F4EFE0]/30 text-center sm:text-left mt-3 font-normal tracking-wide">
          Aligned to the Supported Accommodation (England) Regulations 2023 &nbsp;·&nbsp; © 2026 Regwell
        </div>
      </div>

    </div>
  );
}