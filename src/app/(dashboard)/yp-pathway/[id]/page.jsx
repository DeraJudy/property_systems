import ViewYpProfile from '@/features/dashbord/yp_pathway/ViewYpProfile'
import React from 'react'

export default async function Page({ params }) {
  const { id } = await params;

  return (
    <div>
      <ViewYpProfile id={id} />
    </div>
  );
}