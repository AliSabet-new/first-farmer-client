import { Suspense } from "react";

import { BlogFeedView } from "@/features/blog/blog-feed.view";
import { BlogFeedShimmer } from "@/features/blog/components/blog-feed-shimmer.view";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "مجله اول‌کشاورز",
  description:
    "مقالات، اخبار و راهنماهای کشاورزی در مجله اول‌کشاورز — مطالب تخصصی برای کشاورزان و تأمین‌کنندگان.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <Suspense fallback={<BlogFeedShimmer />}>
      <BlogFeedView />
    </Suspense>
  );
}
