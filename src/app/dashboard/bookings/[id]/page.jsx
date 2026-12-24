import BookingDetail from "@/components/dashboard/BookingDetail";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `Pesanan ${id} - UmrahQu` };
}

export default async function BookingDetailPage({ params }) {
  const { id } = await params;
  return <BookingDetail id={id} />;
}
