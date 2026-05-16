'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import emailjs from '@emailjs/browser'; 

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function ShareLinkPage() {
  const [properties, setProperties] = useState([]);
  const [serviceUsers, setServiceUsers] = useState([]);
  
  const [selectedPage, setSelectedPage] = useState('/support-logs');
  const [selectedProperty, setSelectedProperty] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [email, setEmail] = useState('');
  const [duration, setDuration] = useState('72'); 
  const [customMessage, setCustomMessage] = useState('');

  const [step, setStep] = useState(1); // 1: Config, 2: Compose Email, 3: Success Screen
  const [generatedLink, setGeneratedLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState('');

  useEffect(() => {
    fetchProperties();
  }, []);

  async function fetchProperties() {
    setLoading(true);
    const { data, error } = await supabase.from('properties').select('property_name, id');
    if (error) console.error('Error fetching properties:', error);
    else setProperties(data || []);
    setLoading(false);
  }

  async function handlePropertyChange(propertyName) {
    setSelectedProperty(propertyName);
    setSelectedUser('');
    if (!propertyName) {
      setServiceUsers([]);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('service_user_intake')
      .select('*')
      .eq('property_name', propertyName);

    if (error) console.error('Error fetching service users:', error);
    else setServiceUsers(data || []);
    setLoading(false);
  }

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    if (!selectedUser) return alert('Please select a service user');
    setStep(2); 
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    setEmailStatus('sending');

    const constructedTargetUrl = `${selectedPage}/${selectedUser}`;
    const expiresAt = new Date(Date.now() + parseInt(duration) * 60 * 60 * 1000).toISOString();

    try {
      // 1. Save record to your Supabase database backend
      const { data, error } = await supabase
        .from('expiring_links')
        .insert([{ 
          original_url: constructedTargetUrl, 
          allowed_email: email.toLowerCase().trim(), 
          expires_at: expiresAt,
          custom_message: customMessage 
        }])
        .select().single();

      if (error) throw error;

      // 2. DYNAMIC LINK SELECTION RULE
      // This builds exactly what you requested: /support-logs/[id] or /personal-independence/[id]
      const baseUrl = window.location.origin;
      const finalGeneratedLink = `${baseUrl}${selectedPage}/${data.id}`;
      setGeneratedLink(finalGeneratedLink);

      // 3. Prepare parameters for EmailJS execution
      const templateParams = {
        to_email: email.toLowerCase().trim(),
        secure_link: finalGeneratedLink,
        message: customMessage,
        expiry_hours: duration,
      };

      const result = await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,   
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,  
        templateParams,
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY    
      );

      if (result.status === 200) {
        setEmailStatus('success');
        setStep(3); // Route forward to clean Success/Refresh Screen
      } else {
        throw new Error('EmailJS rejection');
      }
    } catch (err) {
      console.error('Error executing secure dispatch:', err);
      setEmailStatus('error');
    } finally {
      setLoading(false);
    }
  };

  // Resets the client form cleanly back to initial state
  const handleRefreshAndReset = () => {
    setSelectedProperty('');
    setSelectedUser('');
    setEmail('');
    setCustomMessage('');
    setDuration('72');
    setEmailStatus('');
    setGeneratedLink('');
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-black flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#FFFDD0] border border-black/10 rounded-lg p-8 shadow-sm">
        
        {step === 1 && (
          <>
            <h1 className="text-2xl font-serif font-bold mb-1 text-center text-[#123d2b]">Configure Secure Link</h1>
            <p className="text-xs text-center text-black/50 mb-6 uppercase tracking-wider">Step 1 of 2</p>
            
            <form onSubmit={handleCreateRecord} className="space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Target View</label>
                <select
                  className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
                  value={selectedPage}
                  onChange={(e) => setSelectedPage(e.target.value)}
                >
                  <option value="/support-logs">Support Logs (/support-logs)</option>
                  <option value="/personal-independence">Independence Journey (/personal-independence)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Property</label>
                <select
                  className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
                  value={selectedProperty}
                  onChange={(e) => handlePropertyChange(e.target.value)}
                >
                  <option value="">-- Choose a Property --</option>
                  {properties.map((prop) => (
                    <option key={prop.id} value={prop.property_name}>{prop.property_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Service User</label>
                <select
                  className="w-full p-3 bg-[#f5f0e6] text-black border border-black/20 rounded text-sm focus:outline-none focus:border-black"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  disabled={!selectedProperty}
                >
                  <option value="" className="text-black bg-[#FFFDD0]">-- Choose a Service User --</option>
                  {serviceUsers.map((user) => (
                    <option key={user.id} value={user.id} className="text-black bg-[#FFFDD0]">
                      {user.service_user_name || `${user.first_name} ${user.last_name}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Recipient Destination Email</label>
                <input
                  type="email"
                  required
                  placeholder="receiver@email.com"
                  className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm focus:outline-none focus:border-black"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Expiration Timeline</label>
                <select
                  className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                >
                  <option value="24">24 Hours (1 Day)</option>
                  <option value="72">72 Hours (3 Days)</option>
                  <option value="168">168 Hours (1 Week)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest disabled:opacity-50"
              >
                {loading ? 'Preparing Signature...' : 'Next: Compose Message'}
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="text-2xl font-serif font-bold mb-1 text-center text-[#123d2b]">Compose Delivery Email</h1>
            <p className="text-xs text-center text-black/50 mb-6 uppercase tracking-wider">Step 2 of 2</p>

            <form onSubmit={handleSendEmail} className="space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Sending Secure Link To:</label>
                <p className="text-sm font-mono font-bold bg-black/5 p-2 rounded border border-black/5">{email}</p>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Add a message for the recipient</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Hello, please find the requested access key link below to review our client profile logs..."
                  className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm focus:outline-none focus:border-black resize-none"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest disabled:opacity-50"
              >
                {emailStatus === 'sending' ? 'Dispatching Mail...' : 'Send Secure Access Email'}
              </button>

              {emailStatus === 'error' && (
                <div className="text-red-600 text-xs text-center mt-2">
                  Failed to send email. Please verify your connection or try again.
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setEmailStatus('');
                }}
                disabled={loading}
                className="w-full bg-transparent text-black/60 border border-black/20 py-2 rounded text-xs uppercase tracking-wider hover:bg-black/5 transition"
              >
                ← Back / Modify Setup
              </button>
            </form>
          </>
        )}

        {/* Requirements 2: Success Notice Confirmation & Refresh Actions */}
        {step === 3 && (
          <div className="text-center py-4 space-y-6 animate-fade-in">
            <div className="w-16 h-16 bg-emerald-100 border border-emerald-300 rounded-full flex items-center justify-center mx-auto text-emerald-700 text-2xl font-bold shadow-sm">
              ✓
            </div>
            
            <div>
              <h2 className="text-xl font-serif font-bold text-[#123d2b] mb-2">Email Dispatched!</h2>
              <p className="text-sm text-black/70 max-w-xs mx-auto">
                Secure link successfully transmitted to <span className="font-mono font-bold text-black">{email}</span>.
              </p>
            </div>

            <div className="bg-black/5 p-3 rounded border border-black/5 text-left text-xs space-y-1">
              <span className="font-bold text-black/40 uppercase tracking-wider block">Generated Target URL:</span>
              <p className="font-mono text-black break-all select-all p-1 bg-white border border-black/5 rounded">{generatedLink}</p>
            </div>

            <hr className="border-black/10 my-4" />

            <button
              type="button"
              onClick={handleRefreshAndReset}
              className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest"
            >
              ↻ Create Another Link
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

// 'use client';

// import { useState, useEffect } from 'react';
// import { createClient } from '@supabase/supabase-js';

// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
// );

// export default function ShareLinkPage() {
//   const [properties, setProperties] = useState([]);
//   const [serviceUsers, setServiceUsers] = useState([]);
  
//   const [selectedPage, setSelectedPage] = useState('/support-logs');
//   const [selectedProperty, setSelectedProperty] = useState('');
//   const [selectedUser, setSelectedUser] = useState('');
//   const [email, setEmail] = useState('');
//   const [duration, setDuration] = useState('72'); 
//   const [customMessage, setCustomMessage] = useState('');

//   const [step, setStep] = useState(1); // 1: Setup Form, 2: Send Email Form
//   const [generatedLink, setGeneratedLink] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [emailStatus, setEmailStatus] = useState('');

//   useEffect(() => {
//     fetchProperties();
//   }, []);

//   async function fetchProperties() {
//     setLoading(true);
//     const { data, error } = await supabase.from('properties').select('property_name, id');
//     if (error) console.error('Error fetching properties:', error);
//     else setProperties(data || []);
//     setLoading(false);
//   }

//   async function handlePropertyChange(propertyName) {
//     setSelectedProperty(propertyName);
//     setSelectedUser('');
//     if (!propertyName) {
//       setServiceUsers([]);
//       return;
//     }
//     setLoading(true);
//     const { data, error } = await supabase
//       .from('service_user_intake')
//       .select('*')
//       .eq('property_name', propertyName);

//     if (error) console.error('Error fetching service users:', error);
//     else setServiceUsers(data || []);
//     setLoading(false);
//   }

//   const handleCreateRecord = async (e) => {
//     e.preventDefault();
//     if (!selectedUser) return alert('Please select a service user');
//     setLoading(true);

//     // Direct structural URL appending the user ID cleanly: /personal-independence/ID
//     const constructedTargetUrl = `${selectedPage}/${selectedUser}`;
//     const expiresAt = new Date(Date.now() + parseInt(duration) * 60 * 60 * 1000).toISOString();

//     try {
//       const { data, error } = await supabase
//         .from('expiring_links')
//         .insert([{ 
//           original_url: constructedTargetUrl, 
//           allowed_email: email.toLowerCase().trim(), 
//           expires_at: expiresAt,
//           custom_message: customMessage
//         }])
//         .select().single();

//       if (error) throw error;

//       const baseUrl = window.location.origin;
//       setGeneratedLink(`${baseUrl}/view/${data.id}`);
//       setStep(2); // Move to final verification and sending step
//     } catch (error) {
//       alert('Database error: ' + error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSendEmail = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setEmailStatus('sending');

//     try {
//       // Triggering Next.js internal API Route (Created in Step 3)
//       const res = await fetch('/api/send-secure-link', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           toEmail: email.toLowerCase().trim(),
//           secureLink: generatedLink,
//           message: customMessage,
//           expiryHours: duration
//         })
//       });

//       if (res.ok) {
//         setEmailStatus('success');
//       } else {
//         throw new Error('Failed to dispatch mail server payload');
//       }
//     } catch (err) {
//       console.error(err);
//       setEmailStatus('error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#f5f0e6] text-black flex flex-col items-center justify-center p-6">
//       <div className="w-full max-w-md bg-[#FFFDD0] border border-black/10 rounded-lg p-8 shadow-sm">
        
//         {step === 1 ? (
//           <>
//             <h1 className="text-2xl font-serif font-bold mb-1 text-center text-[#123d2b]">Configure Secure Link</h1>
//             <p className="text-xs text-center text-black/50 mb-6 uppercase tracking-wider">Step 1 of 2</p>
            
//             <form onSubmit={handleCreateRecord} className="space-y-5">
//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Target View</label>
//                 <select
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
//                   value={selectedPage}
//                   onChange={(e) => setSelectedPage(e.target.value)}
//                 >
//                   <option value="/support-logs">Support Logs (/support-logs)</option>
//                   <option value="/personal-independence">Independence Journey (/personal-independence)</option>
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Property</label>
//                 <select
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
//                   value={selectedProperty}
//                   onChange={(e) => handlePropertyChange(e.target.value)}
//                 >
//                   <option value="">-- Choose a Property --</option>
//                   {properties.map((prop) => (
//                     <option key={prop.id} value={prop.property_name}>{prop.property_name}</option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Service User</label>
//                 <select
//                   className="w-full p-3 bg-[#f5f0e6] text-black border border-black/20 rounded text-sm focus:outline-none focus:border-black"
//                   value={selectedUser}
//                   onChange={(e) => setSelectedUser(e.target.value)}
//                   disabled={!selectedProperty}
//                 >
//                   <option value="" className="text-black bg-[#FFFDD0]">-- Choose a Service User --</option>
//                   {serviceUsers.map((user) => (
//                     <option key={user.id} value={user.id} className="text-black bg-[#FFFDD0]">
//                       {user.service_user_name || `${user.first_name} ${user.last_name}`}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Recipient Destination Email</label>
//                 <input
//                   type="email"
//                   required
//                   placeholder="receiver@email.com"
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm focus:outline-none focus:border-black"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Expiration Timeline</label>
//                 <select
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
//                   value={duration}
//                   onChange={(e) => setDuration(e.target.value)}
//                 >
//                   <option value="24">24 Hours (1 Day)</option>
//                   <option value="72">72 Hours (3 Days)</option>
//                   <option value="168">168 Hours (1 Week)</option>
//                 </select>
//               </div>

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest disabled:opacity-50"
//               >
//                 {loading ? 'Preparing Signature...' : 'Next: Compose Message'}
//               </button>
//             </form>
//           </>
//         ) : (
//           <>
//             <h1 className="text-2xl font-serif font-bold mb-1 text-center text-[#123d2b]">Compose Delivery Email</h1>
//             <p className="text-xs text-center text-black/50 mb-6 uppercase tracking-wider">Step 2 of 2</p>

//             <form onSubmit={handleSendEmail} className="space-y-5">
//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Sending Secure Link To:</label>
//                 <p className="text-sm font-mono font-bold bg-black/5 p-2 rounded border border-black/5">{email}</p>
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Add a message for the recipient</label>
//                 <textarea
//                   rows={4}
//                   required
//                   placeholder="Hello, please find the requested access key link below to review our client profile logs..."
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm focus:outline-none focus:border-black resize-none"
//                   value={customMessage}
//                   onChange={(e) => setCustomMessage(e.target.value)}
//                 />
//               </div>

//               {emailStatus === 'success' ? (
//                 <div className="bg-emerald-950/10 border border-emerald-900/20 text-emerald-900 p-4 rounded text-center text-sm">
//                   ✓ Secure communication successfully dispatched to client inbox.
//                 </div>
//               ) : (
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest disabled:opacity-50"
//                 >
//                   {emailStatus === 'sending' ? 'Dispatching Mail...' : 'Send Secure Access Email'}
//                 </button>
//               )}

//               <button
//                 type="button"
//                 onClick={() => setStep(1)}
//                 className="w-full bg-transparent text-black/60 border border-black/20 py-2 rounded text-xs uppercase tracking-wider hover:bg-black/5 transition"
//               >
//                 ← Back / Modify Setup
//               </button>
//             </form>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }


// 'use client';

// import { useState, useEffect } from 'react';
// import { createClient } from '@supabase/supabase-js';

// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
// );

// export default function ShareLinkPage() {
//   const [properties, setProperties] = useState([]);
//   const [serviceUsers, setServiceUsers] = useState([]);
  
//   const [selectedPage, setSelectedPage] = useState('/support-logs');
//   const [selectedProperty, setSelectedProperty] = useState('');
//   const [selectedUser, setSelectedUser] = useState('');
//   const [email, setEmail] = useState('');
//   const [duration, setDuration] = useState('72'); 
//   const [customMessage, setCustomMessage] = useState('');

//   const [step, setStep] = useState(1); // 1: Setup Form, 2: Send Email Form
//   const [generatedLink, setGeneratedLink] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [emailStatus, setEmailStatus] = useState('');

//   useEffect(() => {
//     fetchProperties();
//   }, []);

//   async function fetchProperties() {
//     setLoading(true);
//     const { data, error } = await supabase.from('properties').select('property_name, id');
//     if (error) console.error('Error fetching properties:', error);
//     else setProperties(data || []);
//     setLoading(false);
//   }

//   async function handlePropertyChange(propertyName) {
//     setSelectedProperty(propertyName);
//     setSelectedUser('');
//     if (!propertyName) {
//       setServiceUsers([]);
//       return;
//     }
//     setLoading(true);
//     const { data, error } = await supabase
//       .from('service_user_intake')
//       .select('*')
//       .eq('property_name', propertyName);

//     if (error) console.error('Error fetching service users:', error);
//     else setServiceUsers(data || []);
//     setLoading(false);
//   }

//   const handleCreateRecord = async (e) => {
//     e.preventDefault();
//     if (!selectedUser) return alert('Please select a service user');
//     setLoading(true);

//     // Creates the internal matching target layout path /personal-independence/uuid
//     const constructedTargetUrl = `${selectedPage}/${selectedUser}`;
//     const expiresAt = new Date(Date.now() + parseInt(duration) * 60 * 60 * 1000).toISOString();

//     try {
//       const { data, error } = await supabase
//         .from('expiring_links')
//         .insert([{ 
//           original_url: constructedTargetUrl, 
//           allowed_email: email.toLowerCase().trim(), 
//           expires_at: expiresAt,
//           custom_message: customMessage
//         }])
//         .select().single();

//       if (error) throw error;

//       const baseUrl = window.location.origin;
//       // This forms the specific endpoint verification wall url
//       setGeneratedLink(`${baseUrl}/view/${data.id}`);
//       setStep(2); 
//     } catch (error) {
//       alert('Database record save failure: ' + error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSendEmail = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setEmailStatus('sending');

//     try {
//       // We instruct Supabase to handle the dispatching. 
//       // It sends the user directly to your dynamic view verification wall route.
//       const { error } = await supabase.auth.signInWithOtp({
//         email: email.toLowerCase().trim(),
//         options: {
//           emailRedirectTo: generatedLink, 
//         },
//       });

//       if (error) throw error;

//       setEmailStatus('success');
//     } catch (err) {
//       console.error('Supabase OTP Dispatch Error:', err);
//       alert(`Mail Dispatch Error: ${err.message}`);
//       setEmailStatus('error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#f5f0e6] text-black flex flex-col items-center justify-center p-6">
//       <div className="w-full max-w-md bg-[#FFFDD0] border border-black/10 rounded-lg p-8 shadow-sm">
        
//         {step === 1 ? (
//           <>
//             <h1 className="text-2xl font-serif font-bold mb-1 text-center text-[#123d2b]">Configure Secure Link</h1>
//             <p className="text-xs text-center text-black/50 mb-6 uppercase tracking-wider">Step 1 of 2</p>
            
//             <form onSubmit={handleCreateRecord} className="space-y-5">
//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Target View</label>
//                 <select
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
//                   value={selectedPage}
//                   onChange={(e) => setSelectedPage(e.target.value)}
//                 >
//                   <option value="/support-logs">Support Logs (/support-logs)</option>
//                   <option value="/personal-independence">Independence Journey (/personal-independence)</option>
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Property</label>
//                 <select
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
//                   value={selectedProperty}
//                   onChange={(e) => handlePropertyChange(e.target.value)}
//                 >
//                   <option value="">-- Choose a Property --</option>
//                   {properties.map((prop) => (
//                     <option key={prop.id} value={prop.property_name}>{prop.property_name}</option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Select Service User</label>
//                 <select
//                   className="w-full p-3 bg-[#f5f0e6] text-black border border-black/20 rounded text-sm focus:outline-none focus:border-black"
//                   value={selectedUser}
//                   onChange={(e) => setSelectedUser(e.target.value)}
//                   disabled={!selectedProperty}
//                 >
//                   <option value="" className="text-black bg-[#FFFDD0]">-- Choose a Service User --</option>
//                   {serviceUsers.map((user) => (
//                     <option key={user.id} value={user.id} className="text-black bg-[#FFFDD0]">
//                       {user.service_user_name || `${user.first_name} ${user.last_name}`}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Recipient Destination Email</label>
//                 <input
//                   type="email"
//                   required
//                   placeholder="receiver@email.com"
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm focus:outline-none focus:border-black"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//               </div>

//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Expiration Timeline</label>
//                 <select
//                   className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm appearance-none focus:outline-none focus:border-black"
//                   value={duration}
//                   onChange={(e) => setDuration(e.target.value)}
//                 >
//                   <option value="24">24 Hours (1 Day)</option>
//                   <option value="72">72 Hours (3 Days)</option>
//                   <option value="168">168 Hours (1 Week)</option>
//                 </select>
//               </div>

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest disabled:opacity-50"
//               >
//                 {loading ? 'Preparing Record...' : 'Next: Save Link Details'}
//               </button>
//             </form>
//           </>
//         ) : (
//           <>
//             <h1 className="text-2xl font-serif font-bold mb-1 text-center text-[#123d2b]">Confirm Delivery Email</h1>
//             <p className="text-xs text-center text-black/50 mb-6 uppercase tracking-wider">Step 2 of 2</p>

//             <form onSubmit={handleSendEmail} className="space-y-5">
//               <div>
//                 <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Sending Secure Access Email To:</label>
//                 <p className="text-sm font-mono font-bold bg-black/5 p-2 rounded border border-black/5">{email}</p>
//               </div>

//               <div className="bg-[#f5f0e6] p-4 rounded border border-black/10 text-xs text-black/70 space-y-2">
//                 <span className="font-bold uppercase tracking-wider block">Security Settings Loaded:</span>
//                 <p>• Access URL points to entry checkpoint validation interface.</p>
//                 <p>• Verification emails route via custom SMTP identity.</p>
//               </div>

//               {emailStatus === 'success' ? (
//                 <div className="bg-emerald-950/10 border border-emerald-900/20 text-emerald-900 p-4 rounded text-center text-sm">
//                   ✓ Verification email successfully dispatched via Supabase SMTP.
//                 </div>
//               ) : (
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest disabled:opacity-50"
//                 >
//                   {emailStatus === 'sending' ? 'Triggering SMTP...' : 'Send Access Email Now'}
//                 </button>
//               )}

//               <button
//                 type="button"
//                 onClick={() => setStep(1)}
//                 className="w-full bg-transparent text-black/60 border border-black/20 py-2 rounded text-xs uppercase tracking-wider hover:bg-black/5 transition"
//               >
//                 ← Back / Modify Setup
//               </button>
//             </form>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }