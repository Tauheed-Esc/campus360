import ComplaintDetailClient from "./complaint-detail-client";

export const runtime = "edge";

export default function ComplaintDetailRoute() {
  return <ComplaintDetailClient />;
}
