"use client";

import { Toaster as SonnerToaster, toast } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-center"
      offset={24}
      mobileOffset={16}
      containerAriaLabel="Уведомления"
      toastOptions={{
        closeButtonAriaLabel: "Закрыть уведомление",
      }}
    />
  );
}

export { toast };
