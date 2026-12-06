import { redirect } from "next/navigation";

/** The full travel guides are not written yet (decisions.md 2026-12-06): until then this goes to the four answers on the home page. */
export default function Page() {
  redirect("/#basics");
}
