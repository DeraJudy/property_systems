import { redirect } from "next/navigation";

// New people are invited from the new Regwell's Users page, which puts them in the right
// organisation with a role. This page used to sign them up from the browser, with no organisation.
export default function AddUserPage() {
  redirect("https://www.regwell.co.uk/users");
}
