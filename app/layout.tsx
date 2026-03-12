import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ContinueFocusPomodoro",
  description: "A beautiful Pomodoro timer with session configuration",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body>{children}</body>
    </html>
  );
}
