// 'use client';

// import { useState, useEffect } from 'react';
// import { useParams, useRouter } from 'next/navigation';
// import { createClient } from '@supabase/supabase-js';

// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
// );

// export default function ReceiverViewPage() {
//   const { id } = useParams();
//   const router = useRouter();
  
//   const [loading, setLoading] = useState(true);
//   const [linkData, setLinkData] = useState(null);
//   const [status, setStatus] = useState('verifying'); // verifying, auth_required, expired, unauthorized, accessible
  
//   const [email, setEmail] = useState('');
//   const [authSent, setAuthSent] = useState(false);
//   const [sessionUser, setSessionUser] = useState(null);

//   useEffect(() => {
//     // 1. Get initial auth session
//     supabase.auth.getSession().then(({ data: { session } }) => {
//       setSessionUser(session?.user || null);
//       checkLinkValidity(session?.user?.email);
//     });

//     // 2. Listen for auth changes (like returning from magic link)
//     const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
//       setSessionUser(session?.user || null);
//       checkLinkValidity(session?.user?.email);
//     });

//     return () => subscription.unsubscribe();
//   }, [id]);

//   const checkLinkValidity = async (currentLoggedInEmail) => {
//     try {
//       const { data, error } = await supabase
//         .from('expiring_links')
//         .select('*')
//         .eq('id', id)
//         .single();

//       if (error || !data) {
//         setStatus('not_found');
//         return;
//       }

//       setLinkData(data);

//       // Verify expiration
//       if (new Date() > new Date(data.expires_at)) {
//         setStatus('expired');
//         return;
//       }

//       // Verify authentication alignment
//       if (!currentLoggedInEmail) {
//         setStatus('auth_required');
//       } else if (currentLoggedInEmail.toLowerCase().trim() !== data.allowed_email.toLowerCase().trim()) {
//         setStatus('unauthorized');
//       } else {
//         setStatus('accessible');
//       }
//     } catch (err) {
//       setStatus('error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     if (email.toLowerCase().trim() !== linkData?.allowed_email.toLowerCase().trim()) {
//       setStatus('unauthorized');
//       setLoading(false);
//       return;
//     }

//     const { error } = await supabase.auth.signInWithOtp({
//       email: email.toLowerCase().trim(),
//       options: {
//         emailRedirectTo: window.location.href, // Redirect back to this exact dynamic route
//       },
//     });

//     if (error) alert('Error sending login link: ' + error.message);
//     else setAuthSent(true);
//     setLoading(false);
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center text-black">
//         <p className="text-sm uppercase tracking-widest animate-pulse font-medium">Validating security signatures...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#f5f0e6] text-black flex flex-col items-center justify-center p-6">
//       <div className="w-full max-w-md bg-[#FFFDD0] border border-black/10 rounded-lg p-8 shadow-sm text-center">
        
//         {status === 'expired' && (
//           <div>
//             <h2 className="text-xl font-serif font-bold text-red-800 mb-2">Link Expired</h2>
//             <p className="text-sm text-black/60">This secure link was time-sensitive and has expired.</p>
//           </div>
//         )}

//         {status === 'not_found' && (
//           <div>
//             <h2 className="text-xl font-serif font-bold mb-2">Not Found</h2>
//             <p className="text-sm text-black/60">The requested access link does not exist.</p>
//           </div>
//         )}

//         {status === 'unauthorized' && (
//           <div>
//             <h2 className="text-xl font-serif font-bold text-red-800 mb-2">Access Denied</h2>
//             <p className="text-sm text-black/60 mb-4">
//               Your logged-in account ({sessionUser?.email}) is not authorized to view this link.
//             </p>
//             <button 
//               onClick={() => supabase.auth.signOut()}
//               className="text-xs underline tracking-wider uppercase font-semibold text-black hover:text-black/70"
//             >
//               Sign out to switch accounts
//             </button>
//           </div>
//         )}

//         {status === 'auth_required' && (
//           <div>
//             <h2 className="text-xl font-serif font-bold mb-3 text-[#123d2b]">Identity Verification</h2>
//             <p className="text-xs text-black/60 mb-6 uppercase tracking-wider">Secure Access Portal</p>
            
//             {!authSent ? (
//               <form onSubmit={handleLogin} className="space-y-4 text-left">
//                 <div>
//                   <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Confirm Your Email</label>
//                   <input
//                     type="email"
//                     required
//                     placeholder="name@company.com"
//                     className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded focus:outline-none focus:border-black text-sm text-black"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                   />
//                 </div>
//                 <button
//                   type="submit"
//                   className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest"
//                 >
//                   Send Access Link
//                 </button>
//               </form>
//             ) : (
//               <div className="py-4">
//                 <p className="text-sm text-emerald-800 mb-2 font-medium">✓ Check your email inbox.</p>
//                 <p className="text-xs text-black/60">Click the login button inside the email to immediately access your shared dashboard.</p>
//               </div>
//             )}
//           </div>
//         )}

//         {status === 'accessible' && (
//           <div>
//             <div className="w-12 h-12 bg-[#123d2b]/10 rounded-full flex items-center justify-center mx-auto mb-4">
//               <span className="text-[#123d2b] text-xl">🔒</span>
//             </div>
//             <h2 className="text-xl font-serif font-bold text-[#123d2b] mb-2">Access Verified</h2>
//             <p className="text-xs text-black/50 uppercase tracking-wider mb-6">Authenticated as {sessionUser?.email}</p>
            
//             <button
//               onClick={() => router.push(linkData?.original_url)}
//               className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest text-center"
//             >
//               View Document Module
//             </button>
            
//             <div className="mt-6 pt-4 border-t border-black/5">
//               <p className="text-[11px] text-black/40">
//                 Expires: <span className="font-mono font-medium">{new Date(linkData?.expires_at).toLocaleString()}</span>
//               </p>
//             </div>
//           </div>
//         )}

//       </div>
//     </div>
//   );
// }


'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function ReceiverViewPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [linkData, setLinkData] = useState(null);
  const [status, setStatus] = useState('verifying'); // verifying, auth_required, expired, unauthorized, accessible
  
  const [email, setEmail] = useState('');
  const [authSent, setAuthSent] = useState(false);
  const [sessionUser, setSessionUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessionUser(session?.user || null);
      checkLinkValidity(session?.user?.email);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionUser(session?.user || null);
      checkLinkValidity(session?.user?.email);
    });

    return () => subscription.unsubscribe();
  }, [id]);

  const checkLinkValidity = async (currentLoggedInEmail) => {
    try {
      const { data, error } = await supabase
        .from('expiring_links')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        setStatus('not_found');
        return;
      }

      setLinkData(data);

      if (new Date() > new Date(data.expires_at)) {
        setStatus('expired');
        return;
      }

      if (!currentLoggedInEmail) {
        setStatus('auth_required');
      } else if (currentLoggedInEmail.toLowerCase().trim() !== data.allowed_email.toLowerCase().trim()) {
        setStatus('unauthorized');
      } else {
        setStatus('accessible');
      }
    } catch (err) {
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (email.toLowerCase().trim() !== linkData?.allowed_email.toLowerCase().trim()) {
      setStatus('unauthorized');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: email.toLowerCase().trim(),
      options: { emailRedirectTo: window.location.href }
    });

    if (error) alert('Error: ' + error.message);
    else setAuthSent(true);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center text-black">
        <p className="text-sm uppercase tracking-widest animate-pulse font-medium">Decrypting Gateway Tokens...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-black flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#FFFDD0] border border-black/10 rounded-lg p-8 shadow-sm">
        
        {status === 'expired' && (
          <div className="text-center">
            <h2 className="text-xl font-serif font-bold text-red-800 mb-2">Link Expired</h2>
            <p className="text-sm text-black/60">This workspace link was time-sensitive and has terminated.</p>
          </div>
        )}

        {status === 'not_found' && (
          <div className="text-center">
            <h2 className="text-xl font-serif font-bold mb-2">Access Portal Invalid</h2>
            <p className="text-sm text-black/60">The structural link signature is invalid.</p>
          </div>
        )}

        {status === 'unauthorized' && (
          <div className="text-center">
            <h2 className="text-xl font-serif font-bold text-red-800 mb-2">Access Restriction</h2>
            <p className="text-sm text-black/60 mb-4">
              Logged in account ({sessionUser?.email}) lacks credentials for this token.
            </p>
            <button 
              onClick={() => supabase.auth.signOut()}
              className="text-xs underline tracking-wider uppercase font-semibold text-black hover:text-black/70"
            >
              Sign out to change user accounts
            </button>
          </div>
        )}

        {status === 'auth_required' && (
          <div>
            <h2 className="text-xl font-serif font-bold text-center text-[#123d2b] mb-1">Identity Verification</h2>
            <p className="text-xs text-center text-black/40 mb-6 uppercase tracking-wider font-mono">Secure Validation Wall</p>
            
            {linkData?.custom_message && (
              <div className="mb-6 p-4 bg-[#f5f0e6] border-l-2 border-black/30 rounded text-sm italic text-black/80">
                "{linkData.custom_message}"
              </div>
            )}

            {!authSent ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Confirm Registered Email</label>
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    className="w-full p-3 bg-[#f5f0e6] border border-black/20 rounded text-sm focus:outline-none focus:border-black"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest"
                >
                  Verify Identity
                </button>
              </form>
            ) : (
              <div className="py-4 text-center">
                <p className="text-sm text-emerald-800 mb-2 font-medium">✓ Authentication email dispatched.</p>
                <p className="text-xs text-black/60">Check your inbox to finish logging in.</p>
              </div>
            )}
          </div>
        )}

        {status === 'accessible' && (
          <div className="text-center">
            <div className="w-12 h-12 bg-[#123d2b]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-[#123d2b] text-xl">🔒</span>
            </div>
            <h2 className="text-xl font-serif font-bold text-[#123d2b] mb-2">Clearance Approved</h2>
            <p className="text-xs text-black/50 uppercase tracking-wider mb-6">Authenticated: {sessionUser?.email}</p>
            
            <button
              onClick={() => router.push(linkData?.original_url)}
              className="w-full bg-black text-[#FFFDD0] py-3 rounded font-medium hover:bg-black/90 transition text-sm uppercase tracking-widest text-center"
            >
              Enter Dashboard Module
            </button>
          </div>
        )}

      </div>
    </div>
  );
}