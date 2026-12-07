import { redirect } from "next/navigation"
import { SHOW_BLOG } from "@/lib/features"

// While the blog is hidden, /blog redirects to the home page.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  if (!SHOW_BLOG) redirect("/")
  return children
}
