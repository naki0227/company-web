// One entry per book or magazine issue, shared by all of its reading notes.
// Article bodies live in content/blog, not on the bookshelf.
import type { Post } from "./posts";

type Book = { id: string; title: string; publisher: string; source: string; amazon?: string; kind: "技術書" | "技術誌" };

const books: Book[] = [
  {
    id: "software-design-2027-01",
    title: "Software Design 2027年1月号",
    publisher: "技術評論社",
    source: "https://gihyo.jp/magazine/SD/archive/2027/202701",
    amazon: "https://link.amazon/B06KJrxgV",
    kind: "技術誌",
  },
];

export const booksPath = "/blog/books";
export const bookPath = (id: string) => `${booksPath}/${id}`;
export const findBook = (id?: string) => books.find((book) => book.id === id);

export function bookGroups(posts: Post[]) {
  return books
    .map((book) => ({
      book,
      posts: posts.filter((post) => post.book === book.id && post.kind !== "release")
        .sort((a, b) => b.date.localeCompare(a.date)),
    }))
    .filter((group) => group.posts.length > 0)
    .sort((a, b) => b.posts[0].date.localeCompare(a.posts[0].date));
}
