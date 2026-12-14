import "server-only";
import { connect } from "./connect";

/** Build-time and request-time reads of published content (tg_reader). */
export const readerDb = () => connect("reader");
/** Enquiry inserts only (tg_enquiry_writer). */
export const writerDb = () => connect("writer");
