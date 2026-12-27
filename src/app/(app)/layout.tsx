import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@mantine/core";
import { AppFrame } from "@/components/layout/app-frame";
import { UserMenu } from "@/components/layout/user-menu";
import { getSession } from "@/lib/session";
import { SITE_NAME } from "@/lib/site";

// Private pages stay out of search results.
export const metadata: Metadata = {
  title: { absolute: SITE_NAME },
  robots: { index: false, follow: false },
};

// The shell is static and always renders {children}. The session guard lives
// in each page (requireUser), because layouts don't re-run on client
// navigation and a layout redirect would drop the page segment.
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppFrame
      userMenu={
        <Suspense fallback={<Skeleton circle height={32} />}>
          <CurrentUserMenu />
        </Suspense>
      }
    >
      {children}
    </AppFrame>
  );
}

async function CurrentUserMenu() {
  const session = await getSession();
  if (!session) return null;
  const { name, email, image } = session.user;
  return <UserMenu name={name} email={email} image={image} />;
}
