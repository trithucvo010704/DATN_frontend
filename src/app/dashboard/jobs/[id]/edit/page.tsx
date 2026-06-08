import JobForm from "../../components/JobForm";

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <JobForm jobId={id} isEdit />;
}
