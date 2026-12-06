'use client';

import React from 'react';
import { DEFAULT_SALES_WHATSAPP } from '@/lib/showroomConfig';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';

export function FloatingWhatsApp() {
  return (
    <div className="fixed bottom-4 right-4 z-30 sm:bottom-6 sm:right-6">
      <div className="rounded-[8px] bg-white p-1 shadow-lg ring-1 ring-black/10">
        <WhatsAppButton
          phone={DEFAULT_SALES_WHATSAPP}
          size="md"
          label="Konsultasi via WhatsApp"
        />
      </div>
    </div>
  );
}
