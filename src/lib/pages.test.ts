import { expect, it } from "vitest";
import { pageNumbers, pagingQuery, readPaging } from "./pages";

const read = (query: string, total = 132, at?: number) => {
  const { page, pages, size, from, to } = readPaging(new URLSearchParams(query), total, at);
  return [page, pages, size, from, to];
};

it("reads the page and the size of an address, 25 at first", () => {
  expect(read("")).toEqual([1, 6, 25, 0, 25]);
  expect(read("page=2")).toEqual([2, 6, 25, 25, 50]);
  expect(read("page=6")).toEqual([6, 6, 25, 125, 132]);
  expect(read("page=2&size=100")).toEqual([2, 2, 100, 100, 132]);
  expect(read("page=14&size=10")).toEqual([14, 14, 10, 130, 132]);
  expect(read("", 0)).toEqual([1, 1, 25, 0, 0]);
  expect(read("", 25)).toEqual([1, 1, 25, 0, 25]);
});

it("shows entries at an address that asks for a page or a size there is not", () => {
  expect(read("page=99")).toEqual([6, 6, 25, 125, 132]);
  for (const bad of ["page=0", "page=-1", "page=1.5", "page=x", "page=", "size=7", "size=x"]) expect([bad, read(bad)]).toEqual([bad, [1, 6, 25, 0, 25]]);
});

it("opens the page of an entry, unless the address has a page", () => {
  expect(read("", 132, 24)[0]).toBe(1);
  expect(read("", 132, 25)[0]).toBe(2);
  expect(read("size=10", 132, 131)[0]).toBe(14);
  expect(read("page=1", 132, 131)[0]).toBe(1);
});

it("writes the page always, and the size only when it is not the first one", () => {
  expect(pagingQuery(1, 25)).toEqual({ page: "1", size: "" });
  expect(pagingQuery(3, 10)).toEqual({ page: "3", size: "10" });
});

it("shortens the numbers to seven places, and leaves out no page alone", () => {
  const row = (page: number, pages: number) => pageNumbers(page, pages).map((n) => n ?? "…").join(" ");
  expect(row(1, 1)).toBe("1");
  expect(row(4, 7)).toBe("1 2 3 4 5 6 7");
  expect(row(1, 14)).toBe("1 2 3 4 5 … 14");
  expect(row(4, 14)).toBe("1 2 3 4 5 … 14");
  expect(row(5, 14)).toBe("1 … 4 5 6 … 14");
  expect(row(10, 14)).toBe("1 … 9 10 11 … 14");
  expect(row(11, 14)).toBe("1 … 10 11 12 13 14");
  expect(row(14, 14)).toBe("1 … 10 11 12 13 14");
});
