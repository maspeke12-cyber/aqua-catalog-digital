import { AdminClient } from "@/components/admin/AdminClient";
import { getShowroomData } from "@/lib/showroomService";

export default async function AdminPage() {
  const initialData = await getShowroomData();
  return <AdminClient initialData={initialData} />;
}
