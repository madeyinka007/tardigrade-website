"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { dbDeps } from "@/lib/enquiry/db-deps";
import { handleEnquiry, type EnquiryState } from "@/lib/enquiry/handler";
import { clientIp } from "@/lib/enquiry/rate-limit";

/** Server Action bound to the contact form (contracts/enquiry-submission.md "Action result"). */
export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const h = await headers();
  const state = await handleEnquiry(formData, clientIp(h.get("x-forwarded-for"), h.get("x-real-ip")), dbDeps());
  if (state.status === "success") redirect("/contact/thank-you");
  return state;
}
