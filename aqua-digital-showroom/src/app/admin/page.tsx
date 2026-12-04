import { AdminClient } from "@/components/admin/AdminClient";
import { getShowroomData } from "@/lib/showroomService";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const initialData = await getShowroomData();
  return <AdminClient initialData={initialData} />;
}
