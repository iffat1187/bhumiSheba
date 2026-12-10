import { type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type Ticket } from "@/lib/store";

export function WorkPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full max-w-[920px] px-5 py-8 sm:px-10 sm:py-12 min-w-0 gap-[22px] text-[#15352e]">
      <header className="my-1">
        <h1 className="text-[clamp(2rem,3.6vw,3.3rem)] font-semibold leading-tight tracking-[-.05em]">
          {title}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[#4a625c]">
          {description}
        </p>
      </header>
      {children}
    </div>
  );
}
export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card className="min-w-0 border-[#d6e0dc] bg-white text-inherit shadow-none">
      <CardHeader>
        <CardTitle>
          <h2 className="text-[1.2rem] font-semibold tracking-[-.02em]">
            {title}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
export function TicketList({
  tickets,
  empty,
}: {
  tickets: Ticket[];
  empty: string;
}) {
  return tickets.length ? (
    <ul>
      {tickets.map((t) => (
        <li className="border-b border-[#d5e1dc] last:border-b-0" key={t.id}>
          <Link
            className="flex min-h-14 items-center gap-3 py-3 text-[#1a644e]"
            href={"/app/tickets/" + t.id}
          >
            <span className="min-w-0 flex-1">
              <strong className="block break-words">{t.subject}</strong>
              <small className="block text-[#4a625c]">
                {t.category} · {t.updated.slice(0, 10)}
              </small>
            </span>
            <Badge variant="outline">{t.status}</Badge>
            <ArrowUpRight size={18} />
          </Link>
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-[#4a625c]">{empty}</p>
  );
}
