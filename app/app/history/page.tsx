import Link from "next/link";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { conversations, removeConversation } from "@/lib/conversations";
import { Button } from "@/components/ui/button";

export default async function Page() {
  const user = await requireUser("/app/history");
  const rows = conversations(user.id);
  async function remove(form: FormData) {
    "use server";
    const current = await requireUser("/app/history");
    const id = form.get("id");
    if (typeof id === "string") removeConversation(current.id, id);
    revalidatePath("/app/history");
  }
  return (
    <section className="mx-auto max-w-[880px] p-[clamp(24px,5vw,64px)]">
      <h1 className="mb-6 text-[clamp(1.75rem,4vw,2.5rem)] font-bold">
        Conversation history
      </h1>
      {rows.length === 0 ? (
        <p>
          Your saved conversations will appear here.{" "}
          <Link className="underline underline-offset-4" href="/app/agent">
            Talk to the agent
          </Link>
        </p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex items-center justify-between gap-5 border-b border-[#c5d7ce] py-4"
            >
              <div>
                <Link
                  className="underline underline-offset-4"
                  href={"/app/agent?id=" + row.id}
                >
                  {row.title}
                </Link>
                <p>
                  {row.kind === "voice" ? "Voice" : "Text"} ·{" "}
                  <time dateTime={new Date(row.updated).toISOString()}>
                    {new Date(row.updated).toLocaleDateString("en-GB", {
                      timeZone: "Asia/Dhaka",
                    })}
                  </time>
                </p>
              </div>
              <form action={remove}>
                <input type="hidden" name="id" value={row.id} />
                <Button
                  variant="destructive"
                  type="submit"
                  aria-label={"Delete " + row.title}
                >
                  Delete
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
