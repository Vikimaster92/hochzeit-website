// GET/POST /api/rsvp – Rückmeldungen lesen und speichern (Fristen aus public/einstellungen.js).
import { EINSTELLUNGEN } from "../../public/einstellungen.js";
import { rsvpHandler } from "../_lib/rsvp-api.js";

export const onRequest = rsvpHandler({ einstellungen: EINSTELLUNGEN });
