import { webcrypto } from "node:crypto";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App";
import api from "./api";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

function renderStore(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><CartProvider><App /></CartProvider></AuthProvider>
    </MemoryRouter>
  );
}

test("shows the landing page and links to the catalog", async () => {
  vi.spyOn(api, "get").mockResolvedValue({ data: [] });
  renderStore("/");
  expect(screen.getByRole("heading", { name: /wear it.*live in it/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /explore the collection/i })).toHaveAttribute("href", "/shop");
  expect(await screen.findByText("No products are available yet.")).toBeInTheDocument();
});

test("filters the catalog using categories from the loaded products", async () => {
  vi.spyOn(api, "get").mockResolvedValue({ data: [
    { _id: "one", name: "Cotton tee", category: "T-Shirts", price: 19, countInStock: 4 },
    { _id: "two", name: "Canvas tote", category: "Accessories", price: 24, countInStock: 3 },
  ] });
  renderStore("/shop");
  await screen.findByRole("heading", { name: "Canvas tote" });
  fireEvent.change(screen.getByRole("combobox", { name: "Filter by category" }), { target: { value: "Accessories" } });
  expect(screen.queryByRole("heading", { name: "Cotton tee" })).toBeNull();
  expect(screen.getByRole("heading", { name: "Canvas tote" })).toBeInTheDocument();
});

test("takes a customer to order history after a successful checkout clears the bag", async () => {
  vi.stubGlobal("crypto", webcrypto);
  const order = { _id: "order-abcd1234", status: "Pending", total: 24, createdAt: "2026-01-01", items: [] };
  vi.spyOn(api, "post").mockResolvedValue({ data: order });
  vi.spyOn(api, "get").mockResolvedValue({ data: [order] });
  localStorage.setItem("token", "test-token");
  localStorage.setItem("user", JSON.stringify({ _id: "buyer", name: "Store Buyer", email: "buyer@example.com" }));
  localStorage.setItem("cart", JSON.stringify([{ _id: "item", name: "Tee", price: 19, qty: 1 }]));
  renderStore("/checkout");

  fireEvent.change(screen.getByLabelText("Full delivery address"), { target: { value: "12 Example Street, City, ZIP" } });
  fireEvent.click(screen.getByRole("button", { name: /place order/i }));
  expect(await screen.findByRole("heading", { name: "Order history" })).toBeInTheDocument();
  expect(await screen.findByText(/Order ABCD1234/i)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Shopping bag, 0 items" })).toBeInTheDocument();
});
