import { notFound } from "next/navigation";

/** Sends unknown URLs to the translated 404 page. */
export default function UnknownPage() {
  notFound();
}
