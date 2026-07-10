import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, isAdminConfigured, verifyAdminToken } from '@/lib/admin-auth';
import { AdminLogin } from '@/components/admin-login';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isAdminConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md text-center space-y-2">
          <h1 className="text-xl font-semibold text-red-600">
            Admin access not configured
          </h1>
          <p className="text-sm text-gray-600">
            Set the <code>ADMIN_PASSWORD</code> environment variable to enable
            the dashboard.
          </p>
        </div>
      </div>
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (!verifyAdminToken(token)) {
    return <AdminLogin />;
  }

  return <>{children}</>;
}
