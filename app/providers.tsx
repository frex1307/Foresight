"use client";
import { PrivyProvider } from "@privy-io/react-auth";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID!}
      config={{
        loginMethods: ["google", "twitter", "wallet"],
        appearance: {
          theme: "dark",
          accentColor: "#5B5FEF",
        },
      }}
    >
      {children}
    </PrivyProvider>
  );
}
