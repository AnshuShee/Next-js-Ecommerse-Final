import Image from "next/image";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth-helpers";
import { CartBadge } from "@/components/store/CartBadge";
import { MobileMenu, NavLinks } from "@/components/store/NavLinks";
import { UserMenu } from "@/components/store/UserMenu";

export async function Navbar() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <MobileMenu />
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/images/logo.svg"
              alt="NovaMart Logo"
              width={150}
              height={36}
              priority
            />
          </Link>
          <NavLinks />
        </div>

        <div className="flex items-center gap-3">
          <CartBadge />
          <UserMenu
            user={
              user
                ? { name: user.name, email: user.email, role: user.role }
                : null
            }
          />
        </div>
      </div>
    </header>
  );
}
