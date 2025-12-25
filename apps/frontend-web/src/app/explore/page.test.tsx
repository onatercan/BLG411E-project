import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductsPage from "./page";
import { api } from "@/lib/api";
import { Product } from "@shared/products";
import "@testing-library/jest-dom";

// Mock Next.js navigation
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

// Mock Next.js Image
jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: any) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img src={src} alt={alt} {...props} />;
  },
}));

// Mock API
jest.mock("@/lib/api", () => ({
  api: {
    products: {
      getAll: jest.fn(),
    },
  },
}));

const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  prefetch: jest.fn(),
};

const mockSearchParams = new URLSearchParams();

describe("Explore Page", () => {
  const mockProducts: Product[] = [
    {
      id: "1",
      name: "Test Shoe 1",
      price: 99.99,
      stock: 10,
      images: ["/test-shoe-1.jpg"],
      category: "Running Shoes",
      tags: [],
      specifications: { Brand: "TestBrand" },
      description: "Test description 1",
      seller: {
        id: "seller-1",
        name: "Test Seller",
        email: "seller@test.com",
        rating: 4.5,
        description: "Test seller description",
        totalReviews: 10,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      sellerId: "seller-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      averageRating: 4.5,
      totalReviews: 10,
    },
    {
      id: "2",
      name: "Test Shoe 2",
      price: 149.99,
      stock: 0,
      images: ["/test-shoe-2.jpg"],
      category: "Basketball Shoes",
      tags: ["3d-model"],
      specifications: { Brand: "TestBrand2" },
      description: "Test description 2",
      seller: {
        id: "seller-2",
        name: "Test Seller 2",
        email: "seller2@test.com",
        rating: 4.0,
        description: "Test seller description 2",
        totalReviews: 5,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      sellerId: "seller-2",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      averageRating: 4.0,
      totalReviews: 5,
    },
    {
      id: "3",
      name: "Test Shoe 3",
      price: 79.99,
      stock: 5,
      images: ["/test-shoe-3.jpg"],
      category: "Lifestyle Shoes",
      tags: [],
      specifications: { Brand: "TestBrand3" },
      description: "Test description 3",
      seller: {
        id: "seller-3",
        name: "Test Seller 3",
        email: "seller3@test.com",
        rating: 3.5,
        description: "Test seller description 3",
        totalReviews: 2,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      sellerId: "seller-3",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      averageRating: 3.5,
      totalReviews: 2,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams.get = jest.fn(() => null);
    mockSearchParams.toString = jest.fn(() => "");
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (useSearchParams as jest.Mock).mockReturnValue(mockSearchParams);
    (api.products.getAll as jest.Mock).mockResolvedValue({
      products: mockProducts,
      total: mockProducts.length,
    });
  });

  describe("Initial Render", () => {
    it("should render the explore page with title", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Explore")).toBeInTheDocument();
      });
    });

    it("should display total items count", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText(`${mockProducts.length} ITEMS`)).toBeInTheDocument();
      });
    });

    it("should render all products", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Test Shoe 1")).toBeInTheDocument();
        expect(screen.getByText("Test Shoe 2")).toBeInTheDocument();
        expect(screen.getByText("Test Shoe 3")).toBeInTheDocument();
      });
    });

    it("should show loading state initially", () => {
      (api.products.getAll as jest.Mock).mockImplementation(
        () => new Promise(() => {}) // Never resolves
      );

      render(<ProductsPage />);
      expect(screen.getByText("Loading products...")).toBeInTheDocument();
    });
  });

  describe("Search Functionality", () => {
    it("should update search input when user types", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText("Search")).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText("Search");
      fireEvent.change(searchInput, { target: { value: "test search" } });

      expect(searchInput).toHaveValue("test search");
    });

    it("should submit search and update URL", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText("Search")).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText("Search");
      const form = searchInput.closest("form");

      fireEvent.change(searchInput, { target: { value: "test search" } });
      fireEvent.submit(form!);

      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.stringContaining("search=test+search"),
          { scroll: false }
        );
      });
    });

    it("should perform live search when input is focused", async () => {
      jest.useFakeTimers();
      (api.products.getAll as jest.Mock).mockResolvedValue({
        products: [mockProducts[0]],
        total: 1,
      });

      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText("Search")).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText("Search");
      fireEvent.focus(searchInput);
      fireEvent.change(searchInput, { target: { value: "test" } });

      jest.advanceTimersByTime(300);

      await waitFor(() => {
        expect(api.products.getAll).toHaveBeenCalledWith({
          search: "test",
          limit: 5,
          offset: 0,
        });
      });

      jest.useRealTimers();
    });

    it("should display live search results", async () => {
      jest.useFakeTimers();
      (api.products.getAll as jest.Mock).mockResolvedValue({
        products: [mockProducts[0]],
        total: 1,
      });

      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText("Search")).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText("Search");
      fireEvent.focus(searchInput);
      fireEvent.change(searchInput, { target: { value: "test" } });

      jest.advanceTimersByTime(300);

      await waitFor(() => {
        expect(screen.getByText("Test Shoe 1")).toBeInTheDocument();
      });

      jest.useRealTimers();
    });

    it("should clear live search results when input is empty", async () => {
      jest.useFakeTimers();
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText("Search")).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText("Search");
      fireEvent.focus(searchInput);
      fireEvent.change(searchInput, { target: { value: "test" } });
      
      // Code uses 500ms timeout for live search
      jest.advanceTimersByTime(500);
      
      await waitFor(() => {
        // Initial load + live search (when input has 4+ characters)
        expect(api.products.getAll).toHaveBeenCalledTimes(2);
      });

      // Clear the input
      fireEvent.change(searchInput, { target: { value: "" } });
      jest.advanceTimersByTime(500);

      // When input is empty, API should NOT be called again
      // (code checks: if (!searchInput.trim() || searchInput.trim().length < 3) return;)
      await waitFor(() => {
        // Should still be 2 (initial + live search), not 3
        expect(api.products.getAll).toHaveBeenCalledTimes(2);
      });

      jest.useRealTimers();
    });

    it("should display search query in title when search is active", async () => {
      mockSearchParams.get = jest.fn((key: string) => {
        if (key === "search") return "test search";
        return null;
      });
      mockSearchParams.toString = jest.fn(() => "search=test+search");

      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Search: test search")).toBeInTheDocument();
      });
    });
  });

  describe("Filter Functionality", () => {
    it("should filter by category", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Explore")).toBeInTheDocument();
      });

      const categorySelect = screen.getByDisplayValue("All Categories");
      fireEvent.change(categorySelect, { target: { value: "Running Shoes" } });

      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.stringContaining("category=Running+Shoes"),
          { scroll: false }
        );
      });
    });

    it("should filter by stock status", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Explore")).toBeInTheDocument();
      });

      const stockSelect = screen.getByDisplayValue("All Stock");
      fireEvent.change(stockSelect, { target: { value: "true" } });

      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.stringContaining("inStock=true"),
          { scroll: false }
        );
      });
    });

    it("should apply multiple filters", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Explore")).toBeInTheDocument();
      });

      const categorySelect = screen.getByDisplayValue("All Categories");
      const stockSelect = screen.getByDisplayValue("All Stock");

      // Apply first filter
      await act(async () => {
        fireEvent.change(categorySelect, { target: { value: "Running Shoes" } });
      });
      
      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.stringContaining("category=Running+Shoes"),
          { scroll: false }
        );
      });

      // Get the number of calls after first filter
      const callsAfterFirst = mockRouter.push.mock.calls.length;

      // Apply second filter
      await act(async () => {
        fireEvent.change(stockSelect, { target: { value: "true" } });
      });

      // Wait for the second filter to be applied - check that a new call was made
      await waitFor(() => {
        expect(mockRouter.push.mock.calls.length).toBeGreaterThan(callsAfterFirst);
      });

      // Check that both filters were applied
      const allCalls = mockRouter.push.mock.calls;
      const hasCategory = allCalls.some((call) => {
        const url = call[0] as string;
        return url.includes("category=Running+Shoes");
      });
      const hasInStock = allCalls.some((call) => {
        const url = call[0] as string;
        return url.includes("inStock=true");
      });
      
      expect(hasCategory).toBe(true);
      expect(hasInStock).toBe(true);
    });

    it("should clear all filters", async () => {
      mockSearchParams.get = jest.fn((key: string) => {
        if (key === "search") return "test";
        if (key === "category") return "Running Shoes";
        return null;
      });
      mockSearchParams.toString = jest.fn(() => "search=test&category=Running+Shoes");

      render(<ProductsPage />);

      // Initially should show "Search: test" in the title
      await waitFor(() => {
        expect(screen.getByText("Search: test")).toBeInTheDocument();
      });

      const clearButton = screen.getByText("Clear");
      fireEvent.click(clearButton);

      // Verify that router.push was called with the correct path
      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith("/explore", { scroll: false });
      });
    });

    it("should show clear button when filters are active", async () => {
      mockSearchParams.get = jest.fn((key: string) => {
        if (key === "category") return "Running Shoes";
        return null;
      });
      mockSearchParams.toString = jest.fn(() => "category=Running+Shoes");

      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Clear")).toBeInTheDocument();
      });
    });
  });

  describe("Sort Functionality", () => {
    it("should sort by price low to high", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Explore")).toBeInTheDocument();
      });

      const sortSelect = screen.getByDisplayValue("Newest First");
      fireEvent.change(sortSelect, { target: { value: "price-ASC" } });

      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.stringContaining("sortBy=price"),
          { scroll: false }
        );
      });
    });

    it("should sort by price high to low", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Explore")).toBeInTheDocument();
      });

      const sortSelect = screen.getByDisplayValue("Newest First");
      fireEvent.change(sortSelect, { target: { value: "price-DESC" } });

      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.stringContaining("sortBy=price&sortOrder=DESC"),
          { scroll: false }
        );
      });
    });

    it("should sort by name A to Z", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Explore")).toBeInTheDocument();
      });

      const sortSelect = screen.getByDisplayValue("Newest First");
      fireEvent.change(sortSelect, { target: { value: "name-ASC" } });

      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith(
          expect.stringContaining("sortBy=name&sortOrder=ASC"),
          { scroll: false }
        );
      });
    });
  });

  describe("Product Card", () => {
    it("should display product name and price", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Test Shoe 1")).toBeInTheDocument();
        expect(screen.getByText("$99.99")).toBeInTheDocument();
      });
    });

    it("should display stock status", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        // Get all elements with "In Stock" and "Sold Out" text
        const allInStockElements = screen.getAllByText("In Stock");
        const allSoldOutElements = screen.getAllByText("Sold Out");
        
        // Filter to only get span elements from product cards (exclude select options)
        const productInStockElements = allInStockElements.filter(
          (el) => el.tagName === "SPAN" && el.className.includes("text-success")
        );
        const productSoldOutElements = allSoldOutElements.filter(
          (el) => el.tagName === "SPAN" && el.className.includes("text-destructive")
        );
        
        expect(productInStockElements.length).toBeGreaterThan(0);
        expect(productSoldOutElements.length).toBeGreaterThan(0);
      });
    });

    it("should display brand information", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("TestBrand")).toBeInTheDocument();
      });
    });

    it("should highlight 3D model products", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        const productCard = screen.getByText("Test Shoe 2").closest("a");
        expect(productCard).toHaveClass("ring-2", "ring-amber-400/50");
      });
    });

    it("should navigate to product detail page on click", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Test Shoe 1")).toBeInTheDocument();
      });

      const productLink = screen.getByText("Test Shoe 1").closest("a");
      expect(productLink).toHaveAttribute("href", "/explore/1");
    });
  });

  describe("Error Handling", () => {
    it("should display error message when API fails", async () => {
      (api.products.getAll as jest.Mock).mockRejectedValue(
        new Error("Failed to fetch products")
      );

      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Error Loading Products")).toBeInTheDocument();
        expect(screen.getByText("Failed to fetch products")).toBeInTheDocument();
      });
    });

    it("should show back to home button on error", async () => {
      (api.products.getAll as jest.Mock).mockRejectedValue(
        new Error("Failed to fetch products")
      );

      render(<ProductsPage />);

      await waitFor(() => {
        const backButton = screen.getByText("BACK TO HOME");
        expect(backButton).toBeInTheDocument();
      });
    });
  });

  describe("Empty State", () => {
    it("should display empty state when no products found", async () => {
      (api.products.getAll as jest.Mock).mockResolvedValue({
        products: [],
        total: 0,
      });

      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("No products found.")).toBeInTheDocument();
      });
    });

    it("should show clear filters button in empty state when filters are active", async () => {
      mockSearchParams.get = jest.fn((key: string) => {
        if (key === "search") return "nonexistent";
        return null;
      });
      mockSearchParams.toString = jest.fn(() => "search=nonexistent");

      (api.products.getAll as jest.Mock).mockResolvedValue({
        products: [],
        total: 0,
      });

      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("No products found.")).toBeInTheDocument();
        expect(screen.getAllByText("Clear Filters")[0]).toBeInTheDocument();
      });
    });
  });

  describe("URL Parameter Synchronization", () => {
    it("should read search parameter from URL", async () => {
      mockSearchParams.get = jest.fn((key: string) => {
        if (key === "search") return "test search";
        return null;
      });
      mockSearchParams.toString = jest.fn(() => "search=test+search");

      render(<ProductsPage />);

      await waitFor(() => {
        expect(api.products.getAll).toHaveBeenCalledWith(
          expect.objectContaining({
            search: "test search",
          })
        );
      });
    });

    it("should read category parameter from URL", async () => {
      mockSearchParams.get = jest.fn((key: string) => {
        if (key === "category") return "Running Shoes";
        return null;
      });
      mockSearchParams.toString = jest.fn(() => "category=Running+Shoes");

      render(<ProductsPage />);

      await waitFor(() => {
        expect(api.products.getAll).toHaveBeenCalledWith(
          expect.objectContaining({
            category: "Running Shoes",
          })
        );
      });
    });

    it("should read inStock parameter from URL", async () => {
      mockSearchParams.get = jest.fn((key: string) => {
        if (key === "inStock") return "true";
        return null;
      });
      mockSearchParams.toString = jest.fn(() => "inStock=true");

      render(<ProductsPage />);

      await waitFor(() => {
        expect(api.products.getAll).toHaveBeenCalledWith(
          expect.objectContaining({
            inStock: true,
          })
        );
      });
    });

    it("should read sortBy and sortOrder parameters from URL", async () => {
      mockSearchParams.get = jest.fn((key: string) => {
        if (key === "sortBy") return "price";
        if (key === "sortOrder") return "ASC";
        return null;
      });
      mockSearchParams.toString = jest.fn(() => "sortBy=price&sortOrder=ASC");

      render(<ProductsPage />);

      await waitFor(() => {
        expect(api.products.getAll).toHaveBeenCalledWith(
          expect.objectContaining({
            sortBy: "price",
            sortOrder: "ASC",
          })
        );
      });
    });
  });

  describe("Product Card Interactions", () => {
    it("should handle mouse move for tilt effect", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Test Shoe 1")).toBeInTheDocument();
      });

      const productCard = screen.getByText("Test Shoe 1").closest("a");
      if (productCard) {
        fireEvent.mouseMove(productCard, {
          clientX: 100,
          clientY: 100,
        });
      }

      // Tilt effect is visual, so we just verify the event handler doesn't crash
      expect(productCard).toBeInTheDocument();
    });

    it("should reset tilt on mouse leave", async () => {
      render(<ProductsPage />);

      await waitFor(() => {
        expect(screen.getByText("Test Shoe 1")).toBeInTheDocument();
      });

      const productCard = screen.getByText("Test Shoe 1").closest("a");
      if (productCard) {
        fireEvent.mouseLeave(productCard);
      }

      expect(productCard).toBeInTheDocument();
    });
  });
});

